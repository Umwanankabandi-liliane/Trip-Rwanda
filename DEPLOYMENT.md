# Deployment Checklist

Use this checklist before deploying TripRwanda to production.

## Pre-Deployment

### Code & Configuration

- [x] All features implemented and tested locally
- [x] Build passes without errors (`npm run build`)
- [ ] Environment variables configured in `.env.local`
- [ ] `.env.example` up to date with all required variables
- [ ] `.gitignore` includes all sensitive files
- [ ] Database files (*.sqlite*) are gitignored
- [ ] No hardcoded secrets in code
- [ ] All API routes have proper error handling

### Security

- [ ] Change `SESSION_SECRET` to a strong random value
- [ ] Use production Stripe keys (not test keys)
- [ ] Set up Stripe webhook with production URL
- [ ] Review password complexity requirements
- [ ] Check SQL injection prevention (using prepared statements ✓)
- [ ] Verify CSRF protection on forms
- [ ] Rate limiting on authentication endpoints
- [ ] HTTPS enabled on production domain

### Database

- [ ] Migrate from SQLite to PostgreSQL (recommended)
- [ ] Set up database backups
- [ ] Configure connection pooling
- [ ] Test database migrations
- [ ] Set up session cleanup cron job

### Testing

- [ ] Test signup flow
- [ ] Test login/logout
- [ ] Test listing creation (owner)
- [ ] Test listing approval (admin)
- [ ] Test booking flow end-to-end
- [ ] Test Stripe payment with test cards
- [ ] Test webhook delivery
- [ ] Test on mobile devices
- [ ] Test dark mode
- [ ] Test all user roles (guest, owner, admin)

## Deployment Options

### Option 1: Vercel (Recommended)

**Pros:** Native Next.js support, instant deployment, edge functions
**Cons:** Needs external database (SQLite not supported)

1. Install Vercel CLI: `npm i -g vercel`
2. Run `vercel` in the `web/` directory
3. Set up PostgreSQL database (Vercel Postgres or external)
4. Add environment variables in Vercel dashboard
5. Configure custom domain
6. Set up Stripe webhook with production URL

**Environment Variables to Set:**
```
NODE_ENV=production
DATABASE_URL=postgres://your-db-url
SESSION_SECRET=your-random-secret
STRIPE_SECRET_KEY=sk_live_...
STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_APP_URL=https://your-domain.com
```

### Option 2: Railway

**Pros:** PostgreSQL included, simple deployment, good DX
**Cons:** Paid service, less edge optimization

1. Create account at https://railway.app
2. Create new project
3. Add PostgreSQL database
4. Connect GitHub repository
5. Set environment variables
6. Deploy

### Option 3: Fly.io

**Pros:** Great for databases, full control, competitive pricing
**Cons:** More configuration required

1. Install flyctl: https://fly.io/docs/hands-on/install-flyctl/
2. Run `fly launch` in `web/` directory
3. Configure `fly.toml`
4. Attach Postgres: `fly postgres create`
5. Set secrets: `fly secrets set KEY=value`
6. Deploy: `fly deploy`

### Option 4: VPS (DigitalOcean, Linode, etc.)

**Pros:** Full control, can use SQLite, cost-effective
**Cons:** Manual setup, you manage infrastructure

1. Set up Ubuntu server
2. Install Node.js 20+
3. Clone repository
4. Install dependencies
5. Set up systemd service
6. Configure Nginx reverse proxy
7. Set up SSL with Let's Encrypt
8. Configure environment variables
9. Start application: `npm run start`

## Post-Deployment

### Verification

- [ ] Site loads correctly at production URL
- [ ] All pages render properly
- [ ] Signup/login works
- [ ] Owner can create listings
- [ ] Admin can approve listings
- [ ] Booking flow works end-to-end
- [ ] Stripe payment processes correctly
- [ ] Webhooks are being received
- [ ] Email notifications work (if implemented)
- [ ] Mobile responsiveness verified
- [ ] Performance acceptable (Lighthouse score)

### Monitoring

- [ ] Set up error tracking (Sentry, LogRocket, etc.)
- [ ] Configure uptime monitoring (UptimeRobot, BetterStack)
- [ ] Monitor Stripe dashboard for failed payments
- [ ] Set up database backup schedule
- [ ] Configure log aggregation
- [ ] Set up alerts for critical errors

### Going Live

- [ ] Create initial admin account
- [ ] Seed with 3-5 high-quality listings
- [ ] Test all flows with real users
- [ ] Prepare customer support channel
- [ ] Create terms of service & privacy policy
- [ ] Add analytics (Google Analytics, Plausible, etc.)
- [ ] Set up SEO (meta tags, sitemap, robots.txt)

## Marketing & Launch

### Pre-Launch

- [ ] Test with 5-10 beta users
- [ ] Collect feedback and iterate
- [ ] Prepare launch announcement
- [ ] Create social media accounts
- [ ] Design marketing materials

### Launch Checklist

- [ ] Announce on social media
- [ ] Post in relevant communities (Reddit, Facebook groups)
- [ ] Reach out to Kigali tourism groups
- [ ] Send to diaspora communities
- [ ] Contact local property owners
- [ ] Submit to product directories
- [ ] Reach out to travel bloggers
- [ ] Consider paid ads (Facebook, Google)

### Post-Launch

- [ ] Monitor user feedback
- [ ] Track key metrics (signups, bookings, revenue)
- [ ] Respond to user questions quickly
- [ ] Fix critical bugs immediately
- [ ] Iterate based on usage patterns
- [ ] Build email list
- [ ] Create content marketing strategy

## Maintenance

### Weekly

- [ ] Check error logs
- [ ] Review failed payments
- [ ] Monitor database size
- [ ] Check webhook delivery success rate
- [ ] Review user feedback

### Monthly

- [ ] Update dependencies
- [ ] Review security advisories
- [ ] Analyze traffic patterns
- [ ] Review and optimize performance
- [ ] Update documentation
- [ ] Backup database
- [ ] Review and moderate content

### Quarterly

- [ ] Major feature additions
- [ ] UI/UX improvements
- [ ] Marketing campaigns
- [ ] User surveys
- [ ] Competitor analysis

## Emergency Contacts

**Stripe Support:** https://support.stripe.com  
**Vercel Support:** https://vercel.com/support  
**Next.js Docs:** https://nextjs.org/docs

## Rollback Plan

If critical issues arise:

1. Revert to previous deployment
2. Check error logs for root cause
3. Fix issue in development
4. Test thoroughly
5. Redeploy

Keep previous working build accessible for quick rollback.

---

**Good luck with your launch! 🚀**
