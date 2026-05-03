import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getSubscriptionStatus, createPortalSession } from '@/lib/stripe';
import { db } from '@/lib/db';
import { subscriptions } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const subscriptionStatus = await getSubscriptionStatus(session.user.id);
    
    return NextResponse.json(subscriptionStatus);
  } catch (error) {
    console.error('Subscription status error:', error);
    return NextResponse.json(
      { error: 'Failed to get subscription status' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { action } = body;

    if (action === 'create-portal') {
      const subscription = await db.query.subscriptions.findFirst({
        where: eq(subscriptions.userId, session.user.id),
      });

      if (!subscription?.stripeCustomerId) {
        return NextResponse.json({ error: 'No subscription found' }, { status: 404 });
      }

      const portalSession = await createPortalSession(subscription.stripeCustomerId);
      
      return NextResponse.json({ url: portalSession.url });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Subscription action error:', error);
    return NextResponse.json(
      { error: 'Failed to perform subscription action' },
      { status: 500 }
    );
  }
}
