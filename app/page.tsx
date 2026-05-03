import Link from 'next/link';
import { 
  Bot, 
  MessageSquare, 
  Zap, 
  Shield, 
  CreditCard, 
  LayoutDashboard,
  ArrowRight,
  Check,
  Star
} from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Navigation */}
      <nav className="border-b border-slate-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <Bot className="w-8 h-8 text-primary-600" />
              <span className="text-xl font-bold text-slate-900">AgentKit</span>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/api/auth/signin"
                className="text-slate-600 hover:text-slate-900 font-medium"
              >
                Sign In
              </Link>
              <Link
                href="/api/auth/signin"
                className="btn btn-primary"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-4xl mx-auto animate-fade-in">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-50 text-primary-700 text-sm font-medium mb-6">
              <Star className="w-4 h-4" />
              <span>Production-ready starter kit</span>
            </div>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-slate-900 mb-6 leading-tight">
              Ship your AI agent in{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-primary-400">
                hours, not weeks
              </span>
            </h1>
            <p className="text-xl text-slate-600 mb-8 max-w-2xl mx-auto leading-relaxed">
              Complete AI Agent SaaS template with authentication, chat interface, 
              Stripe payments, and everything you need to launch fast.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link
                href="/api/auth/signin"
                className="btn btn-primary btn-lg text-base w-full sm:w-auto group"
              >
                Start Building Free
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Link>
              <a
                href="#features"
                className="btn btn-outline btn-lg text-base w-full sm:w-auto"
              >
                See Features
              </a>
            </div>
            <p className="text-sm text-slate-500 mt-4">
              No credit card required • Free forever plan available
            </p>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
              Everything you need to ship
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              All the hard work is done. Just focus on your unique AI agent capabilities.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="card p-6 hover:shadow-lg transition-shadow duration-200 animate-slide-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-slate-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-slate-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
              Simple, transparent pricing
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Start free, upgrade when you're ready to scale
            </p>
          </div>

          <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-8">
            {/* Free Plan */}
            <div className="card p-8">
              <div className="mb-6">
                <h3 className="text-2xl font-bold text-slate-900 mb-2">
                  Free
                </h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold text-slate-900">$0</span>
                  <span className="text-slate-600">/month</span>
                </div>
              </div>
              
              <ul className="space-y-3 mb-8">
                {freeFeatures.map((feature, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <span className="text-slate-600">{feature}</span>
                  </li>
                ))}
              </ul>

              <Link
                href="/api/auth/signin"
                className="btn btn-outline w-full"
              >
                Get Started Free
              </Link>
            </div>

            {/* Pro Plan */}
            <div className="card p-8 border-primary-200 ring-2 ring-primary-500 relative">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-primary-600 text-white text-sm font-medium rounded-full">
                Popular
              </div>
              <div className="mb-6">
                <h3 className="text-2xl font-bold text-slate-900 mb-2">
                  Pro
                </h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold text-slate-900">$29</span>
                  <span className="text-slate-600">/month</span>
                </div>
              </div>
              
              <ul className="space-y-3 mb-8">
                {proFeatures.map((feature, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <span className="text-slate-600">{feature}</span>
                  </li>
                ))}
              </ul>

              <Link
                href="/api/auth/signin?plan=pro"
                className="btn btn-primary w-full"
              >
                Start Pro Trial
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-primary-600 to-primary-800">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Ready to build your AI agent?
          </h2>
          <p className="text-xl text-primary-100 mb-8">
            Join thousands of developers shipping AI products faster
          </p>
          <Link
            href="/api/auth/signin"
            className="inline-flex items-center justify-center rounded-lg bg-white text-primary-700 hover:bg-primary-50 h-12 px-8 text-base font-semibold transition-colors"
          >
            Get Started Now
            <ArrowRight className="w-5 h-5 ml-2" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto text-center text-slate-600">
          <p>&copy; 2024 AI Agent Starter Kit. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

const features = [
  {
    icon: MessageSquare,
    title: 'Chat Interface',
    description: 'Beautiful streaming chat UI with message bubbles, tool call display, and conversation history sidebar.',
  },
  {
    icon: Bot,
    title: 'Agent Framework',
    description: 'Complete agent loop with think-act-observe cycle, tool calling system, and conversation memory.',
  },
  {
    icon: Shield,
    title: 'Authentication',
    description: 'NextAuth.js with GitHub and Google OAuth providers. Protected routes and user session management.',
  },
  {
    icon: CreditCard,
    title: 'Stripe Integration',
    description: 'Ready-to-use checkout, subscription management, and webhook handlers. Start accepting payments.',
  },
  {
    icon: LayoutDashboard,
    title: 'User Dashboard',
    description: 'Clean dashboard layout with conversation history, subscription status, and settings.',
  },
  {
    icon: Zap,
    title: 'Streaming Responses',
    description: 'Real-time streaming AI responses using OpenAI SDK with tool execution visualization.',
  },
];

const freeFeatures = [
  '1,000 messages per month',
  'Basic chat interface',
  'GitHub/Google auth',
  'Conversation history',
  'Community support',
];

const proFeatures = [
  'Unlimited messages',
  'Advanced tool calling',
  'Priority AI model access',
  'Custom branding',
  'Priority support',
  'Future feature access',
];
