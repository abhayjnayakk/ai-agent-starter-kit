import OpenAI from 'openai';
import { z } from 'zod';

// ============================================
// Agent Configuration
// ============================================

export interface AgentConfig {
  openaiApiKey: string;
  model?: string;
  maxIterations?: number;
  temperature?: number;
}

export interface Tool {
  name: string;
  description: string;
  parameters: z.ZodType<any>;
  execute: (params: any) => Promise<string>;
}

export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
  toolCalls?: ToolCall[];
}

export interface ToolCall {
  id: string;
  type: 'function';
  function: {
    name: string;
    arguments: string;
  };
}

export interface ToolResult {
  toolCallId: string;
  result: string;
}

// ============================================
// Built-in Tools
// ============================================

export const builtInTools: Tool[] = [
  {
    name: 'search',
    description: 'Search the web for information',
    parameters: z.object({
      query: z.string().describe('The search query'),
    }),
    execute: async ({ query }) => {
      // In a real implementation, you'd use a search API
      return `[Search results for: "${query}"] - This is a mock result. Integrate with your preferred search API.`;
    },
  },
  {
    name: 'get_current_time',
    description: 'Get the current date and time',
    parameters: z.object({}),
    execute: async () => {
      return new Date().toISOString();
    },
  },
  {
    name: 'calculate',
    description: 'Perform mathematical calculations',
    parameters: z.object({
      expression: z.string().describe('The mathematical expression to evaluate'),
    }),
    execute: async ({ expression }) => {
      try {
        // Safe evaluation - only allow basic math
        const sanitized = expression.replace(/[^0-9+\-*/().%\s]/g, '');
        // eslint-disable-next-line no-eval
        const result = eval(sanitized);
        return `Result: ${result}`;
      } catch (error) {
        return `Error evaluating expression: ${error}`;
      }
    },
  },
  {
    name: 'think',
    description: 'Think through a problem step by step',
    parameters: z.object({
      thought: z.string().describe('Your thoughts and reasoning'),
    }),
    execute: async ({ thought }) => {
      return `[Thinking: ${thought}]`;
    },
  },
];

// ============================================
// Memory Management
// ============================================

export class ConversationMemory {
  private messages: Message[] = [];
  private maxMessages: number;

  constructor(maxMessages: number = 20) {
    this.maxMessages = maxMessages;
  }

  addMessage(message: Message): void {
    this.messages.push(message);
    
    // Keep system message always, then sliding window
    if (this.messages.length > this.maxMessages) {
      const systemMessage = this.messages.find(m => m.role === 'system');
      const nonSystemMessages = this.messages.filter(m => m.role !== 'system');
      
      if (systemMessage) {
        this.messages = [systemMessage, ...nonSystemMessages.slice(-this.maxMessages + 1)];
      } else {
        this.messages = nonSystemMessages.slice(-this.maxMessages);
      }
    }
  }

  getMessages(): Message[] {
    return [...this.messages];
  }

  clear(): void {
    this.messages = [];
  }

  getRecentContext(n: number = 5): Message[] {
    return this.messages.slice(-n);
  }
}

// ============================================
// Main Agent Class
// ============================================

export class Agent {
  private openai: OpenAI;
  private config: Required<AgentConfig>;
  private tools: Map<string, Tool>;
  private memory: ConversationMemory;
  private systemPrompt: string;

  constructor(config: AgentConfig) {
    this.config = {
      openaiApiKey: config.openaiApiKey,
      model: config.model || 'gpt-4o',
      maxIterations: config.maxIterations || 10,
      temperature: config.temperature || 0.7,
    };

    this.openai = new OpenAI({ apiKey: this.config.openaiApiKey });
    this.tools = new Map();
    this.memory = new ConversationMemory(20);
    this.systemPrompt = `You are a helpful AI assistant with access to tools.
You can use tools to perform tasks and gather information.
When you need to use a tool, respond with a tool call in the specified format.
Think step by step and explain your reasoning when helpful.`;

    // Register built-in tools
    this.registerTools(builtInTools);
  }

  setSystemPrompt(prompt: string): void {
    this.systemPrompt = prompt;
    this.memory.clear();
  }

  registerTools(tools: Tool[]): void {
    for (const tool of tools) {
      this.tools.set(tool.name, tool);
    }
  }

  getTool(name: string): Tool | undefined {
    return this.tools.get(name);
  }

  listTools(): string[] {
    return Array.from(this.tools.keys());
  }

  private getToolSchemas(): any[] {
    return Array.from(this.tools.values()).map(tool => ({
      type: 'function',
      function: {
        name: tool.name,
        description: tool.description,
        parameters: zodToJsonSchema(tool.parameters),
      },
    }));
  }

  private async callOpenAI(
    messages: Message[],
    toolChoice: 'auto' | 'none' | { type: 'function'; function: { name: string } } = 'auto'
  ): Promise<{ content: string; toolCalls?: ToolCall[] }> {
    const openAIMessages = messages.map(msg => {
      const base: any = {
        role: msg.role,
        content: msg.content,
      };
      
      if (msg.toolCalls && msg.toolCalls.length > 0) {
        base.tool_calls = msg.toolCalls.map(tc => ({
          id: tc.id,
          type: tc.type,
          function: {
            name: tc.function.name,
            arguments: tc.function.arguments,
          },
        }));
      }
      
      return base;
    });

    const tools = this.getToolSchemas();

    const response = await this.openai.chat.completions.create({
      model: this.config.model,
      messages: openAIMessages,
      tools: tools.length > 0 ? tools : undefined,
      tool_choice: tools.length > 0 ? toolChoice : undefined,
      temperature: this.config.temperature,
    });

    const message = response.choices[0].message;
    
    const toolCalls: ToolCall[] | undefined = message.tool_calls?.map(tc => ({
      id: tc.id,
      type: 'function' as const,
      function: {
        name: tc.function.name,
        arguments: tc.function.arguments,
      },
    }));

    return {
      content: message.content || '',
      toolCalls,
    };
  }

  private async executeToolCall(toolCall: ToolCall): Promise<string> {
    const tool = this.tools.get(toolCall.function.name);
    
    if (!tool) {
      return `Error: Tool '${toolCall.function.name}' not found`;
    }

    try {
      const parameters = JSON.parse(toolCall.function.arguments);
      const result = await tool.execute(parameters);
      return result;
    } catch (error) {
      return `Error executing tool '${toolCall.function.name}': ${error}`;
    }
  }

  async run(userMessage: string, onStep?: (step: AgentStep) => void): Promise<string> {
    // Add user message to memory
    this.memory.addMessage({
      role: 'user',
      content: userMessage,
    });

    // Prepare messages with system prompt
    const messages: Message[] = [
      {
        role: 'system',
        content: this.systemPrompt,
      },
      ...this.memory.getMessages(),
    ];

    let iterations = 0;
    let finalResponse = '';

    while (iterations < this.config.maxIterations) {
      iterations++;

      // Get AI response
      const { content, toolCalls } = await this.callOpenAI(messages);

      if (toolCalls && toolCalls.length > 0) {
        // Agent wants to use tools
        if (onStep) {
          onStep({
            type: 'think',
            iteration: iterations,
            content: 'Planning tool execution...',
          });
        }

        const assistantMessage: Message = {
          role: 'assistant',
          content,
          toolCalls,
        };
        
        this.memory.addMessage(assistantMessage);
        messages.push(assistantMessage);

        // Execute tool calls
        for (const toolCall of toolCalls) {
          if (onStep) {
            onStep({
              type: 'tool',
              iteration: iterations,
              toolName: toolCall.function.name,
              toolArgs: toolCall.function.arguments,
            });
          }

          const result = await this.executeToolCall(toolCall);

          if (onStep) {
            onStep({
              type: 'observation',
              iteration: iterations,
              toolName: toolCall.function.name,
              result,
            });
          }

          // Add tool result as assistant message
          const toolMessage: Message = {
            role: 'assistant',
            content: result,
            toolCalls: [toolCall],
          };
          
          this.memory.addMessage(toolMessage);
          messages.push(toolMessage);
        }

        // Continue loop - agent will reason about tool results
        continue;
      } else {
        // Agent gave final response
        finalResponse = content;
        
        const assistantMessage: Message = {
          role: 'assistant',
          content: finalResponse,
        };
        
        this.memory.addMessage(assistantMessage);
        
        if (onStep) {
          onStep({
            type: 'final',
            iteration: iterations,
            content: finalResponse,
          });
        }
        
        break;
      }
    }

    if (iterations >= this.config.maxIterations) {
      finalResponse = 'Agent exceeded maximum iterations. Please try again.';
    }

    return finalResponse;
  }

  async *runStreaming(userMessage: string): AsyncGenerator<AgentStep, string, unknown> {
    // Add user message to memory
    this.memory.addMessage({
      role: 'user',
      content: userMessage,
    });

    const messages: Message[] = [
      {
        role: 'system',
        content: this.systemPrompt,
      },
      ...this.memory.getMessages(),
    ];

    let iterations = 0;
    let finalResponse = '';

    while (iterations < this.config.maxIterations) {
      iterations++;

      // Get AI response
      const { content, toolCalls } = await this.callOpenAI(messages);

      if (toolCalls && toolCalls.length > 0) {
        yield {
          type: 'think',
          iteration: iterations,
          content: 'Planning tool execution...',
        };

        const assistantMessage: Message = {
          role: 'assistant',
          content,
          toolCalls,
        };
        
        this.memory.addMessage(assistantMessage);
        messages.push(assistantMessage);

        for (const toolCall of toolCalls) {
          yield {
            type: 'tool',
            iteration: iterations,
            toolName: toolCall.function.name,
            toolArgs: toolCall.function.arguments,
          };

          const result = await this.executeToolCall(toolCall);

          yield {
            type: 'observation',
            iteration: iterations,
            toolName: toolCall.function.name,
            result,
          };

          const toolMessage: Message = {
            role: 'assistant',
            content: result,
            toolCalls: [toolCall],
          };
          
          this.memory.addMessage(toolMessage);
          messages.push(toolMessage);
        }

        continue;
      } else {
        finalResponse = content;
        
        const assistantMessage: Message = {
          role: 'assistant',
          content: finalResponse,
        };
        
        this.memory.addMessage(assistantMessage);
        
        yield {
          type: 'final',
          iteration: iterations,
          content: finalResponse,
        };
        
        break;
      }
    }

    if (iterations >= this.config.maxIterations) {
      finalResponse = 'Agent exceeded maximum iterations. Please try again.';
    }

    return finalResponse;
  }

  getMemory(): Message[] {
    return this.memory.getMessages();
  }

  clearMemory(): void {
    this.memory.clear();
  }
}

// ============================================
// Types for Streaming
// ============================================

export type AgentStep =
  | { type: 'think'; iteration: number; content: string }
  | { type: 'tool'; iteration: number; toolName: string; toolArgs: string }
  | { type: 'observation'; iteration: number; toolName: string; result: string }
  | { type: 'final'; iteration: number; content: string };

// ============================================
// Helper Functions
// ============================================

function zodToJsonSchema(schema: z.ZodType<any>): any {
  if (schema instanceof z.ZodString) {
    return { type: 'string' };
  }
  if (schema instanceof z.ZodNumber) {
    return { type: 'number' };
  }
  if (schema instanceof z.ZodBoolean) {
    return { type: 'boolean' };
  }
  if (schema instanceof z.ZodArray) {
    return {
      type: 'array',
      items: zodToJsonSchema(schema.element),
    };
  }
  if (schema instanceof z.ZodObject) {
    const properties: Record<string, any> = {};
    const required: string[] = [];
    
    for (const [key, value] of Object.entries(schema.shape)) {
      properties[key] = zodToJsonSchema(value as z.ZodType<any>);
      if (!schema.isOptional()) {
        required.push(key);
      }
    }
    
    return {
      type: 'object',
      properties,
      required: required.length > 0 ? required : undefined,
    };
  }
  return { type: 'string' };
}
