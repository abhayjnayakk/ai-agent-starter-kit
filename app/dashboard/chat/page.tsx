'use client';

import { useState, useEffect, useRef } from 'react';
import { Send, Plus, Trash2, Bot, Loader2, Tool, MessageSquare } from 'lucide-react';
import { nanoid } from 'nanoid';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  toolCalls?: ToolCall[];
}

interface ToolCall {
  id: string;
  type: string;
  function: {
    name: string;
    arguments: string;
  };
}

interface Conversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export default function ChatPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeToolCalls, setActiveToolCalls] = useState<ToolCall[]>([]);
  const [showSidebar, setShowSidebar] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, activeToolCalls]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadConversations = async () => {
    try {
      const response = await fetch('/api/chat');
      const data = await response.json();
      setConversations(data.conversations || []);
    } catch (error) {
      console.error('Failed to load conversations:', error);
    }
  };

  const loadConversation = async (conversationId: string) => {
    try {
      const response = await fetch(`/api/chat?conversationId=${conversationId}`);
      const data = await response.json();
      
      setCurrentConversation(data.conversation);
      setMessages(data.conversation.messages || []);
      setActiveToolCalls([]);
    } catch (error) {
      console.error('Failed to load conversation:', error);
    }
  };

  const createNewConversation = () => {
    setCurrentConversation(null);
    setMessages([]);
    setActiveToolCalls([]);
  };

  const deleteConversation = async (conversationId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    try {
      await fetch(`/api/chat?conversationId=${conversationId}`, {
        method: 'DELETE',
      });

      if (currentConversation?.id === conversationId) {
        createNewConversation();
      }

      loadConversations();
    } catch (error) {
      console.error('Failed to delete conversation:', error);
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: nanoid(),
      role: 'user',
      content: input,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setActiveToolCalls([]);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessage.content,
          conversationId: currentConversation?.id,
        }),
      });

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (reader) {
        let assistantMessage: Message | null = null;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6));

                if (data.type === 'think') {
                  // Agent is thinking
                } else if (data.type === 'tool') {
                  // Agent is calling a tool
                  setActiveToolCalls((prev) => [
                    ...prev,
                    {
                      id: nanoid(),
                      type: 'function',
                      function: {
                        name: data.toolName,
                        arguments: data.toolArgs,
                      },
                    },
                  ]);
                } else if (data.type === 'observation') {
                  // Tool execution result
                  setActiveToolCalls((prev) =>
                    prev.filter((tc) => tc.function.name !== data.toolName)
                  );
                } else if (data.type === 'final') {
                  // Final response
                  if (!assistantMessage) {
                    assistantMessage = {
                      id: nanoid(),
                      role: 'assistant',
                      content: data.content,
                    };
                    setMessages((prev) => [...prev, assistantMessage]);
                  } else {
                    assistantMessage.content = data.content;
                    setMessages((prev) =>
                      prev.map((m) =>
                        m.id === assistantMessage!.id ? assistantMessage! : m
                      )
                    );
                  }
                } else if (data.type === 'done') {
                  // Update conversation list
                  loadConversations();
                  
                  if (!currentConversation && data.conversationId) {
                    setCurrentConversation({
                      id: data.conversationId,
                      title: userMessage.content.slice(0, 50),
                      createdAt: new Date().toISOString(),
                      updatedAt: new Date().toISOString(),
                    });
                  }
                }
              } catch (e) {
                // Skip invalid JSON
              }
            }
          }
        }
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      setMessages((prev) => [
        ...prev,
        {
          id: nanoid(),
          role: 'assistant',
          content: 'Sorry, something went wrong. Please try again.',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="h-full flex">
      {/* Sidebar */}
      <div
        className={`w-80 bg-white border-r border-slate-200 flex flex-col transition-all duration-200 ${
          showSidebar ? '' : 'w-0 overflow-hidden'
        }`}
      >
        <div className="p-4 border-b border-slate-200">
          <button
            onClick={createNewConversation}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span className="font-medium">New Chat</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
            Conversations
          </h3>
          <ul className="space-y-2">
            {conversations.map((conversation) => (
              <li key={conversation.id}>
                <button
                  onClick={() => loadConversation(conversation.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors group ${
                    currentConversation?.id === conversation.id
                      ? 'bg-primary-50 text-primary-700'
                      : 'hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  <MessageSquare className="w-4 h-4 flex-shrink-0" />
                  <span className="flex-1 truncate text-sm">
                    {conversation.title}
                  </span>
                  <button
                    onClick={(e) => deleteConversation(conversation.id, e)}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-slate-200 rounded transition-opacity"
                  >
                    <Trash2 className="w-4 h-4 text-slate-500" />
                  </button>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="h-14 border-b border-slate-200 bg-white flex items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowSidebar(!showSidebar)}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <MessageSquare className="w-5 h-5 text-slate-600" />
            </button>
            <h2 className="font-semibold text-slate-900">
              {currentConversation?.title || 'New Chat'}
            </h2>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="max-w-3xl mx-auto space-y-6">
            {messages.length === 0 && (
              <div className="text-center py-20">
                <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl flex items-center justify-center">
                  <Bot className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-slate-900 mb-2">
                  Start a conversation
                </h3>
                <p className="text-slate-600">
                  Ask me anything - I can use tools to help you!
                </p>
              </div>
            )}

            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${
                  message.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {message.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center flex-shrink-0">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                )}
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                    message.role === 'user'
                      ? 'bg-primary-600 text-white'
                      : 'bg-white border border-slate-200 text-slate-900'
                  }`}
                >
                  <div className="whitespace-pre-wrap break-words">
                    {message.content}
                  </div>
                </div>
              </div>
            ))}

            {/* Active Tool Calls */}
            {activeToolCalls.length > 0 && (
              <div className="flex justify-start">
                <div className="max-w-[80%] space-y-2">
                  {activeToolCalls.map((toolCall) => (
                    <div
                      key={toolCall.id}
                      className="flex items-center gap-2 px-4 py-2 bg-slate-100 border border-slate-200 rounded-lg"
                    >
                      <Loader2 className="w-4 h-4 text-primary-600 animate-spin" />
                      <Tool className="w-4 h-4 text-slate-600" />
                      <span className="text-sm text-slate-700">
                        Using {toolCall.function.name}...
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {isLoading && activeToolCalls.length === 0 && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 px-4 py-2 bg-slate-100 border border-slate-200 rounded-lg">
                  <Loader2 className="w-4 h-4 text-primary-600 animate-spin" />
                  <span className="text-sm text-slate-700">Thinking...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input */}
        <div className="border-t border-slate-200 bg-white p-4">
          <div className="max-w-3xl mx-auto">
            <div className="flex gap-3">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type your message..."
                disabled={isLoading}
                className="flex-1 px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:opacity-50"
              />
              <button
                onClick={sendMessage}
                disabled={!input.trim() || isLoading}
                className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
                <span className="sr-only">Send</span>
              </button>
            </div>
            <p className="text-xs text-slate-500 mt-2">
              Press Enter to send, Shift+Enter for new line
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
