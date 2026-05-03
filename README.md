# AI Agent Starter Kit

> Ship your AI agent in hours, not weeks 🚀

A production-ready AI Agent SaaS template with authentication, streaming chat interface, Stripe payments, and everything you need to launch your AI product.

## ✨ What's Included

- 🎨 **Beautiful Landing Page** - Modern design with hero section, feature grid, and pricing
- 💬 **Streaming Chat Interface** - Real-time AI responses with message bubbles and tool call visualization
- 🤖 **Complete Agent Framework** - Think-Act-Observe loop, tool calling system, conversation memory
- 🔐 **Authentication** - NextAuth.js with GitHub + Google OAuth providers
- 💳 **Stripe Integration** - Checkout, subscription management, webhook handlers
- 📊 **User Dashboard** - Conversation history, subscription status, settings
- 🗄️ **Database** - Drizzle ORM + SQLite (no external DB required)
- 🎯 **API Routes** - RESTful endpoints for chat, auth, and payments

## 🚀 Quick Start

### Prerequisites

- Node.js 18 or higher
- npm, yarn, or pnpm

### Installation

1. **Clone and install dependencies**

```bash
cd ai-agent-starter-kit
npm install
```

2. **Set up environment variables**

Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
cp .env.example .env.local
```

Required environment variables:

```env
# Database
DATABASE_URL="file:././data.db"

# OpenAI
OPENAI_API_KEY="sk-..."

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"

# GitHub OAuth (get from https://github.com/settings/developers)
GITHUB_CLIENT_ID="..."
GITHUB_CLIENT_SECRET="..."

# Google OAuth (get from https://console.cloud.google.com)
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."

# Stripe (get from https://dashboard.stripe.com)
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
STRIPE_PRO_PRICE_ID="price_..."
```

### Generate NextAuth Secret

```bash
openssl rand -base64 32
```

### Stripe Setup

1. Go to [Stripe Dashboard](https://dashboard.stripe.com)
2. Create products and prices:
   - Free Plan: Create a product with $0 price
   - Pro Plan: Create a product with $29/month price
3. Copy the price IDs to your `.env.local`
4. Set up webhook endpoint: `https://yourdomain.com/api/stripe/webhook`
5. Subscribe to these events:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.paid`

### Initialize Database

```bash
npm run db:push
```

This will create the SQLite database and all required tables.

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
ai-agent-starter-kit/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/  # NextAuth routes
│   │   ├── chat/                # Chat API (streaming)
│   │   └── stripe/              # Stripe webhooks
│   ├── dashboard/
│   │   ├── chat/                # Chat interface
│   │   ├── settings/            # User settings
│   │   └── layout.tsx           # Dashboard layout
│   ├── layout.tsx               # Root layout
│   ├── page.tsx                 # Landing page
│   └── providers.tsx            # Session provider
├── lib/
│   ├── ai/
│   │   └── agent.ts             # Agent framework
│   ├── auth.ts                  # NextAuth config
│   ├── db/
│   │   ├── index.ts             # Database connection
│   │   └── schema.ts            # Drizzle schema
│   └── stripe.ts                # Stripe helpers
└── drizzle.config.ts            # Drizzle config
```

## 🛠️ Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **AI**: OpenAI SDK
- **Auth**: NextAuth.js
- **Payments**: Stripe
- **Database**: Drizzle ORM + SQLite
- **Icons**: Lucide React

## 🔌 Customizing the Agent

The agent framework (`lib/ai/agent.ts`) includes:

### Built-in Tools

- `search` - Web search (integrate your preferred search API)
- `get_current_time` - Get current date/time
- `calculate` - Mathematical calculations
- `think` - Step-by-step reasoning

### Adding Custom Tools

```typescript
import { Tool } from '@/lib/ai/agent';
import { z } from 'zod';

const weatherTool: Tool = {
  name: 'get_weather',
  description: 'Get the weather for a location',
  parameters: z.object({
    location: z.string().describe('The city or location'),
  }),
  execute: async ({ location }) => {
    // Call your weather API here
    const weather = await getWeatherFromAPI(location);
    return `Weather in ${location}: ${weather}`;
  },
};

// Register the tool
agent.registerTools([weatherTool]);
```

### Custom System Prompt

```typescript
agent.setSystemPrompt(`
  You are a specialized AI assistant for [your use case].
  Always respond in [specific style/format].
`);
```

## 📊 Database Schema

- **users** - User accounts
- **accounts** - OAuth provider accounts
- **sessions** - User sessions
- **conversations** - Chat conversations
- **messages** - Chat messages
- **subscriptions** - Stripe subscriptions

## 🎨 Customization

### Styling

Edit `tailwind.config.ts` to customize colors, fonts, and more.

### Landing Page

Edit `app/page.tsx` to change the hero, features, and pricing.

### Pricing

Update pricing in both `app/page.tsx` (landing) and `app/dashboard/settings/page.tsx` (dashboard).

## 🚀 Deployment

### Vercel

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy!

### Other Platforms

Ensure your platform supports:
- Serverless functions
- Environment variables
- Webhook endpoints

## 🔐 Security Notes

- Never commit `.env.local`
- Use strong `NEXTAUTH_SECRET`
- Set up Stripe webhook signature verification
- Enable HTTPS in production
- Implement rate limiting for API endpoints

## 📈 Scaling

### Switch to PostgreSQL

Update `lib/db/index.ts`:

```typescript
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

const client = postgres(process.env.DATABASE_URL!);
export const db = drizzle(client, { schema });
```

Update `drizzle.config.ts`:

```typescript
export default {
  schema: './lib/db/schema.ts',
  out: './drizzle',
  driver: 'pg',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
} satisfies Config;
```

## 📝 License

This starter kit is for personal and commercial use. Attribution appreciated but not required.

## 🤝 Support

- 📧 Email: support@yourdomain.com
- 🐛 Issues: GitHub Issues
- 💬 Discord: [Your Discord Link]

## 🎉 What's Next?

- Add more tools to your agent
- Implement custom branding
- Add user analytics
- Create admin dashboard
- Add email notifications
- Implement multi-tenant support

---

Built with ❤️ for the AI builder community. Happy shipping! 🚀
