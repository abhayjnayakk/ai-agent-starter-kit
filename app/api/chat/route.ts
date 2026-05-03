import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { Agent, AgentStep } from '@/lib/ai/agent';
import { db } from '@/lib/db';
import { conversations, messages } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { nanoid } from 'nanoid';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { message, conversationId } = body;

    if (!message || typeof message !== 'string') {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    // Create agent instance
    const agent = new Agent({
      openaiApiKey: process.env.OPENAI_API_KEY!,
      model: 'gpt-4o',
      maxIterations: 10,
      temperature: 0.7,
    });

    // Handle conversation
    let convId = conversationId;
    
    if (convId) {
      // Load existing conversation
      const conversation = await db.query.conversations.findFirst({
        where: eq(conversations.id, convId),
        with: {
          messages: {
            orderBy: (messages, { asc }) => [asc(messages.createdAt)],
          },
        },
      });

      if (!conversation) {
        return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
      }

      // Load messages into agent memory
      if (conversation.messages) {
        for (const msg of conversation.messages) {
          agent['memory'].addMessage({
            role: msg.role as any,
            content: msg.content,
          });
        }
      }
    } else {
      // Create new conversation
      convId = nanoid();
      await db.insert(conversations).values({
        id: convId,
        userId: session.user.id,
        title: message.slice(0, 50) + (message.length > 50 ? '...' : ''),
      });
    }

    // Create encoder for streaming
    const encoder = new TextEncoder();

    // Create a readable stream
    const stream = new ReadableStream({
      async start(controller) {
        try {
          // Save user message
          await db.insert(messages).values({
            id: nanoid(),
            conversationId: convId!,
            role: 'user',
            content: message,
          });

          let fullResponse = '';

          // Run agent with streaming
          for await (const step of agent.runStreaming(message)) {
            const data = JSON.stringify(step);
            controller.enqueue(encoder.encode(`data: ${data}\n\n`));

            if (step.type === 'final') {
              fullResponse = step.content;
            }
          }

          // Save assistant message
          await db.insert(messages).values({
            id: nanoid(),
            conversationId: convId!,
            role: 'assistant',
            content: fullResponse,
          });

          // Send done signal
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'done', conversationId: convId })}\n\n`));
          controller.close();
        } catch (error) {
          console.error('Streaming error:', error);
          const errorData = JSON.stringify({ type: 'error', error: String(error) });
          controller.enqueue(encoder.encode(`data: ${errorData}\n\n`));
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const conversationId = searchParams.get('conversationId');

    if (!conversationId) {
      // Get all conversations
      const userConversations = await db.query.conversations.findMany({
        where: eq(conversations.userId, session.user.id),
        orderBy: (conversations, { desc }) => [desc(conversations.updatedAt)],
        limit: 50,
      });

      return NextResponse.json({ conversations: userConversations });
    }

    // Get specific conversation with messages
    const conversation = await db.query.conversations.findFirst({
      where: eq(conversations.id, conversationId),
      with: {
        messages: {
          orderBy: (messages, { asc }) => [asc(messages.createdAt)],
        },
      },
    });

    if (!conversation) {
      return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
    }

    return NextResponse.json({ conversation });
  } catch (error) {
    console.error('Chat GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const conversationId = searchParams.get('conversationId');

    if (!conversationId) {
      return NextResponse.json({ error: 'Conversation ID is required' }, { status: 400 });
    }

    // Verify ownership
    const conversation = await db.query.conversations.findFirst({
      where: eq(conversations.id, conversationId),
    });

    if (!conversation) {
      return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
    }

    if (conversation.userId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Delete conversation (cascade will delete messages)
    await db.delete(conversations).where(eq(conversations.id, conversationId));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Chat DELETE error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
