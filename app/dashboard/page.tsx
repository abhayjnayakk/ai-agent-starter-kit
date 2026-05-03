import Link from 'next/link';
import { MessageSquare, ArrowRight } from 'lucide-react';

export default function DashboardPage() {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center py-12">
        <h1 className="text-4xl font-bold text-slate-900 mb-4">
          Welcome to your AI Agent Dashboard
        </h1>
        <p className="text-xl text-slate-600 mb-8">
          Start building and testing your AI agent
        </p>

        <Link
          href="/dashboard/chat"
          className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          <MessageSquare className="w-5 h-5" />
          Start Chatting
          <ArrowRight className="w-5 h-5" />
        </Link>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mt-12">
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-2">
            Chat Interface
          </h3>
          <p className="text-slate-600 mb-4">
            Interact with your AI agent through a beautiful streaming chat interface
          </p>
          <Link
            href="/dashboard/chat"
            className="text-primary-600 hover:text-primary-700 font-medium"
          >
            Open Chat →
          </Link>
        </div>

        <div className="card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-2">
            Conversation History
          </h3>
          <p className="text-slate-600 mb-4">
            View and manage all your previous conversations with the agent
          </p>
          <Link
            href="/dashboard/chat"
            className="text-primary-600 hover:text-primary-700 font-medium"
          >
            View History →
          </Link>
        </div>

        <div className="card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-2">
            Settings
          </h3>
          <p className="text-slate-600 mb-4">
            Manage your account, subscription, and preferences
          </p>
          <Link
            href="/dashboard/settings"
            className="text-primary-600 hover:text-primary-700 font-medium"
          >
            Open Settings →
          </Link>
        </div>
      </div>
    </div>
  );
}
