import Stripe from 'stripe';
import { db } from './db';
import { subscriptions } from './db/schema';
import { eq } from 'drizzle-orm';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-11-20.acacia',
});

export const createCheckoutSession = async (
  userId: string,
  priceId: string
) => {
  const subscription = await db.query.subscriptions.findFirst({
    where: eq(subscriptions.userId, userId),
  });

  if (subscription?.stripeCustomerId) {
    const checkoutSession = await stripe.checkout.sessions.create({
      customer: subscription.stripeCustomerId,
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?success=true`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?canceled=true`,
    });

    return checkoutSession;
  } else {
    const checkoutSession = await stripe.checkout.sessions.create({
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?success=true`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?canceled=true`,
      customer_email: undefined, // Let Stripe handle email collection
    });

    return checkoutSession;
  }
};

export const createPortalSession = async (customerId: string) => {
  const portalSession = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard`,
  });

  return portalSession;
};

export const getSubscriptionStatus = async (userId: string) => {
  const subscription = await db.query.subscriptions.findFirst({
    where: eq(subscriptions.userId, userId),
  });

  if (!subscription) {
    return {
      isActive: false,
      plan: 'free',
    };
  }

  return {
    isActive: subscription.status === 'active' || subscription.status === 'trialing',
    plan: subscription.status === 'active' ? 'pro' : 'free',
    stripeSubscriptionId: subscription.stripeSubscriptionId,
  };
};

export const handleWebhook = async (event: Stripe.Event) => {
  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session;
      const customerId = session.customer as string;
      const subscriptionId = session.subscription as string;

      const subscription = await stripe.subscriptions.retrieve(subscriptionId);
      
      const userId = session.metadata?.userId || await getUserIdFromCustomerId(customerId);
      
      if (userId) {
        await db
          .insert(subscriptions)
          .values({
            id: crypto.randomUUID(),
            userId,
            stripeCustomerId: customerId,
            stripeSubscriptionId: subscriptionId,
            stripePriceId: subscription.items.data[0].price.id,
            stripeCurrentPeriodEnd: new Date(subscription.current_period_end * 1000),
            status: subscription.status as any,
          })
          .onConflictDoUpdate({
            target: subscriptions.userId,
            set: {
              stripeSubscriptionId: subscriptionId,
              stripePriceId: subscription.items.data[0].price.id,
              stripeCurrentPeriodEnd: new Date(subscription.current_period_end * 1000),
              status: subscription.status as any,
              updatedAt: new Date(),
            },
          });
      }
      break;
    }

    case 'customer.subscription.updated':
    case 'customer.subscription.deleted': {
      const subscription = event.data.object as Stripe.Subscription;
      
      const existingSubscription = await db.query.subscriptions.findFirst({
        where: eq(subscriptions.stripeSubscriptionId, subscription.id),
      });

      if (existingSubscription) {
        await db
          .update(subscriptions)
          .set({
            stripePriceId: subscription.items.data[0].price.id,
            stripeCurrentPeriodEnd: new Date(subscription.current_period_end * 1000),
            status: subscription.status as any,
            updatedAt: new Date(),
          })
          .where(eq(subscriptions.id, existingSubscription.id));
      }
      break;
    }

    case 'invoice.paid': {
      const invoice = event.data.object as Stripe.Invoice;
      const subscriptionId = invoice.subscription as string;
      
      const subscription = await stripe.subscriptions.retrieve(subscriptionId);
      
      const existingSubscription = await db.query.subscriptions.findFirst({
        where: eq(subscriptions.stripeSubscriptionId, subscriptionId),
      });

      if (existingSubscription) {
        await db
          .update(subscriptions)
          .set({
            status: subscription.status as any,
            updatedAt: new Date(),
          })
          .where(eq(subscriptions.id, existingSubscription.id));
      }
      break;
    }
  }
};

async function getUserIdFromCustomerId(customerId: string): Promise<string | null> {
  const subscription = await db.query.subscriptions.findFirst({
    where: eq(subscriptions.stripeCustomerId, customerId),
  });
  return subscription?.userId || null;
}

export default stripe;
