'use client';

import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { CreditCard, Check, Loader2, ExternalLink, Crown } from 'lucide-react';

interface SubscriptionStatus {
  isActive: boolean;
  plan: 'free' | 'pro';
  stripeSubscriptionId?: string;
}

export default function SettingsPage() {
  const { data: session } = useSession();
  const [subscription, setSubscription] = useState<SubscriptionStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [portalUrl, setPortalUrl] = useState<string | null>(null);

  useEffect(() => {
    loadSubscriptionStatus();
  }, []);

  const loadSubscriptionStatus = async () => {
    try {
      const response = await fetch('/api/stripe/subscription');
      const data = await response.json();
      setSubscription(data);
    } catch (error) {
      console.error('Failed to load subscription status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const startSubscription = async (priceId: string) => {
    setIsProcessing(true);
    try {
      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ priceId }),
      });

      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (error) {
      console.error('Failed to start subscription:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const openCustomerPortal = async () => {
    setIsProcessing(true);
    try {
      const response = await fetch('/api/stripe/subscription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action: 'create-portal' }),
      });

      const data = await response.json();
      if (data.url) {
        window.open(data.url, '_blank');
      }
    } catch (error) {
      console.error('Failed to open customer portal:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Account Section */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 mb-6">Settings</h1>
        
        <div className="card">
          <div className="p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Account</h2>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-700 block mb-1">
                  Name
                </label>
                <p className="text-slate-600">{session?.user?.name || 'Not set'}</p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-slate-700 block mb-1">
                  Email
                </label>
                <p className="text-slate-600">{session?.user?.email}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Subscription Section */}
      <div>
        <div className="card">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <CreditCard className="w-5 h-5 text-slate-600" />
                <h2 className="text-lg font-semibold text-slate-900">Subscription</h2>
              </div>
              
              {subscription?.plan === 'pro' && (
                <div className="flex items-center gap-2 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                  <Crown className="w-4 h-4" />
                  Pro Plan
                </div>
              )}
            </div>

            {subscription?.plan === 'free' ? (
              <div className="space-y-6">
                <div>
                  <p className="text-slate-600 mb-4">
                    You're currently on the Free plan. Upgrade to Pro for unlimited messages 
                    and advanced features.
                  </p>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Free Plan */}
                    <div className="border border-slate-200 rounded-lg p-6">
                      <h3 className="text-xl font-bold text-slate-900 mb-2">
                        Free
                      </h3>
                      <div className="flex items-baseline gap-1 mb-4">
                        <span className="text-3xl font-bold">$0</span>
                        <span className="text-slate-600">/month</span>
                      </div>
                      
                      <ul className="space-y-2 mb-6">
                        <li className="flex items-center gap-2 text-sm text-slate-600">
                          <Check className="w-4 h-4 text-green-600" />
                          1,000 messages/month
                        </li>
                        <li className="flex items-center gap-2 text-sm text-slate-600">
                          <Check className="w-4 h-4 text-green-600" />
                          Basic features
                        </li>
                        <li className="flex items-center gap-2 text-sm text-slate-600">
                          <Check className="w-4 h-4 text-green-600" />
                          Community support
                        </li>
                      </ul>

                      <div className="px-4 py-2 bg-green-100 text-green-700 rounded-lg text-center text-sm font-medium">
                        Current Plan
                      </div>
                    </div>

                    {/* Pro Plan */}
                    <div className="border-2 border-primary-500 rounded-lg p-6 relative">
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-primary-600 text-white text-xs font-medium rounded-full">
                        Popular
                      </div>
                      
                      <h3 className="text-xl font-bold text-slate-900 mb-2">
                        Pro
                      </h3>
                      <div className="flex items-baseline gap-1 mb-4">
                        <span className="text-3xl font-bold">$29</span>
                        <span className="text-slate-600">/month</span>
                      </div>
                      
                      <ul className="space-y-2 mb-6">
                        <li className="flex items-center gap-2 text-sm text-slate-600">
                          <Check className="w-4 h-4 text-green-600" />
                          Unlimited messages
                        </li>
                        <li className="flex items-center gap-2 text-sm text-slate-600">
                          <Check className="w-4 h-4 text-green-600" />
                          Advanced tool calling
                        </li>
                        <li className="flex items-center gap-2 text-sm text-slate-600">
                          <Check className="w-4 h-4 text-green-600" />
                          Priority support
                        </li>
                        <li className="flex items-center gap-2 text-sm text-slate-600">
                          <Check className="w-4 h-4 text-green-600" />
                          Future features
                        </li>
                      </ul>

                      <button
                        onClick={() => startSubscription(process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID || '')}
                        disabled={isProcessing}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        {isProcessing ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Processing...
                          </>
                        ) : (
                          <>
                            Upgrade to Pro
                            <ExternalLink className="w-4 h-4" />
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex items-center gap-3 px-4 py-3 bg-green-50 border border-green-200 rounded-lg">
                  <Check className="w-5 h-5 text-green-600" />
                  <div>
                    <p className="font-medium text-green-900">Pro Plan Active</p>
                    <p className="text-sm text-green-700">
                      Your subscription is active. Enjoy unlimited access!
                    </p>
                  </div>
                </div>

                <button
                  onClick={openCustomerPortal}
                  disabled={isProcessing}
                  className="flex items-center gap-2 px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors disabled:opacity-50"
                >
                  <CreditCard className="w-4 h-4" />
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Opening...
                    </>
                  ) : (
                    <>
                      Manage Subscription
                      <ExternalLink className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
