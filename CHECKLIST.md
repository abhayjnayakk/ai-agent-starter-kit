# ✅ Pre-Launch Checklist

Use this checklist to verify everything is working before deploying or selling.

## Core Functionality

- [ ] User can sign in via GitHub OAuth
- [ ] User can sign in via Google OAuth
- [ ] User session persists across page refreshes
- [ ] User is redirected to dashboard after sign in
- [ ] Protected routes redirect to sign in page

## Chat Interface

- [ ] User can create a new conversation
- [ ] User can send messages
- [ ] AI responds with streaming text
- [ ] Tool calls are displayed during execution
- [ ] Conversation history is saved
- [ ] User can switch between conversations
- [ ] User can delete conversations
- [ ] Messages persist across page refreshes

## Agent Framework

- [ ] Agent responds to user input
- [ ] Agent uses tools when appropriate
- [ ] Built-in tools work (search, calculate, time, think)
- [ ] Agent maintains conversation context
- [ ] Streaming responses work correctly

## Database

- [ ] Database is created on first run
- [ ] User accounts are stored
- [ ] OAuth accounts are linked
- [ ] Conversations are saved
- [ ] Messages are stored with correct conversation ID
- [ ] Foreign key constraints work

## Stripe Integration (Optional but Recommended)

- [ ] Checkout session creates successfully
- [ ] User is redirected to Stripe checkout
- [ ] Webhooks receive events
- [ ] Subscription is created in database
- [ ] User subscription status updates correctly
- [ ] Customer portal link works
- [ ] Subscription cancellation works

## UI/UX

- [ ] Landing page loads correctly
- [ ] All animations work smoothly
- [ ] Mobile responsive design works
- [ ] Sidebar can be toggled on mobile
- [ ] All buttons are clickable
- [ ] Forms have proper validation
- [ ] Loading states display correctly

## Performance

- [ ] Page load time is < 3 seconds
- [ ] Streaming responses start quickly
- [ ] Database queries are efficient
- [ ] No console errors in browser
- [ ] No memory leaks

## Security

- [ ] API routes are protected
- [ ] Environment variables are not exposed
- [ ] Database credentials are secure
- [ ] XSS protection is in place
- [ ] CSRF protection is active (via NextAuth)

## Documentation

- [ ] README is complete and accurate
- [ ] Setup guide is clear
- [ ] Environment variables are documented
- [ ] API routes are documented
- [ ] Code comments explain complex logic

## Deployment Ready

- [ ] Environment variables set for production
- [ ] Database is set up (or plan for production DB)
- [ ] Stripe webhooks configured with production URL
- [ ] NextAuth URL is set correctly
- [ ] Build completes without errors
- [ ] All environment variables are present

## Testing

Test with different browsers:
- [ ] Chrome/Edge
- [ ] Firefox
- [ ] Safari

Test on different devices:
- [ ] Desktop (1920x1080)
- [ ] Laptop (1366x768)
- [ ] Tablet (768x1024)
- [ ] Mobile (375x667)

## Common Issues to Check

1. **Database locked error**: Ensure SQLite WAL mode is enabled
2. **OAuth failures**: Check callback URLs match exactly
3. **Stripe webhooks**: Verify webhook secret matches
4. **Streaming not working**: Check OpenAI API key is valid
5. **Build errors**: Run `npm run lint` to check for issues

## Quick Smoke Test

Run these commands to verify basic functionality:

```bash
# Install dependencies
npm install

# Initialize database
npm run db:push

# Start dev server
npm run dev

# In another terminal, run linting
npm run lint

# Build to check for errors
npm run build
```

## Production Deployment

Before deploying to production:

1. Update `NEXTAUTH_URL` to your production domain
2. Update `NEXT_PUBLIC_APP_URL` to your production domain
3. Set up production database (PostgreSQL recommended)
4. Configure Stripe webhooks with production URL
5. Update Stripe keys to production keys
6. Set `NODE_ENV=production`
7. Enable HTTPS (required for OAuth)
8. Set up monitoring and error tracking

## Ready to Launch?

If you've checked all items above, you're ready to deploy! 🚀

---

Remember to test thoroughly in staging before production.
