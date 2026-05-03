# 🚀 Quick Setup Guide

Follow this guide to get your AI Agent SaaS up and running in 10 minutes.

## 1. Install Dependencies

```bash
npm install
```

## 2. Set Up Environment Variables

Copy the example file:

```bash
cp .env.example .env.local
```

Edit `.env.local` and add your API keys.

### Required Keys

**OpenAI API Key** (required for AI responses)
- Get it from: https://platform.openai.com/api-keys
- Add to `OPENAI_API_KEY`

**NextAuth Secret** (required for sessions)
- Generate one: `openssl rand -base64 32`
- Add to `NEXTAUTH_SECRET`

**GitHub OAuth** (optional but recommended)
1. Go to https://github.com/settings/developers
2. Click "New OAuth App"
3. Set Authorization callback URL: `http://localhost:3000/api/auth/callback/github`
4. Copy Client ID to `GITHUB_CLIENT_ID`
5. Generate Client Secret and add to `GITHUB_CLIENT_SECRET`

**Google OAuth** (optional)
1. Go to https://console.cloud.google.com
2. Create a new project
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add `http://localhost:3000/api/auth/callback/google` to authorized redirect URIs
6. Copy to `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`

## 3. Initialize Database

```bash
npm run db:push
```

This creates `data.db` with all required tables.

## 4. Run Development Server

```bash
npm run dev
```

Visit http://localhost:3000

## 5. Test the Application

1. Click "Get Started" → Sign in with GitHub/Google
2. Go to Chat → Send a message
3. Watch the agent respond with streaming text

## Stripe Setup (Optional - For Payments)

### Create Products

1. Go to https://dashboard.stripe.com
2. Navigate to Products → Add product
3. Create "Pro Plan" with recurring price of $29/month
4. Copy the price ID (starts with `price_`)

### Configure Webhooks

1. Go to https://dashboard.stripe.com/webhooks
2. Add endpoint: `https://yourdomain.com/api/stripe/webhook`
3. (For local testing, use Stripe CLI: `stripe listen --forward-to localhost:3000/api/stripe/webhook`)
4. Subscribe to events:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.paid`
5. Copy webhook signing secret to `STRIPE_WEBHOOK_SECRET`

### Add to .env.local

```env
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
STRIPE_PRO_PRICE_ID="price_..."  # The price ID from step 1
```

## Troubleshooting

### Database Issues

```bash
# Reset database
rm data.db
npm run db:push
```

### Auth Issues

- Make sure `NEXTAUTH_URL` matches your domain (no trailing slash)
- Check that OAuth callback URLs are correct in provider settings

### Build Errors

```bash
# Clear Next.js cache
rm -rf .next
npm run dev
```

### Stripe Webhook Errors

- Verify webhook secret matches exactly
- Check that webhook endpoint is publicly accessible
- Test with Stripe CLI: `stripe trigger checkout.session.completed`

## Next Steps

- Customize the landing page in `app/page.tsx`
- Add custom tools to `lib/ai/agent.ts`
- Update pricing in `app/dashboard/settings/page.tsx`
- Modify colors in `tailwind.config.ts`
- Add your own branding

## Need Help?

Check the main [README.md](./README.md) for detailed documentation.
