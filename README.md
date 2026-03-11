# TripRwanda - Kigali Short-Stay Booking Platform

A modern booking platform for short-stay apartments in Kigali, Rwanda. Built with Next.js 16, TypeScript, and SQLite.

## Features

### For Guests
- 🔍 Browse and search approved listings
- 🏠 Filter by neighborhood, price range, and keywords
- 📅 Book dates with availability checking
- 💳 Mock payment integration (ready for Stripe/MTN Mobile Money)
- 📱 Fully responsive design with dark mode

### For Property Owners
- ✍️ Create and submit listings for approval
- 📸 Add multiple photos via URLs
- 📊 Track listing status (pending/approved/rejected)
- 👤 Secure role-based access
- 💰 **Automatic payouts** - Receive 85% of every booking directly to your bank/Mobile Money
- 🔄 **Subscription management** - $10/month to keep listings active (7-day free trial)
- 🏦 **Connect bank account** - One-time onboarding via Stripe Connect

### For Administrators
- ✅ Approve or reject pending listings
- 📋 Manage all listings in one dashboard
- 🔐 Protected admin routes

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS 4
- **Database:** SQLite with better-sqlite3
- **Authentication:** Bcrypt password hashing with session cookies
- **Payments:** Stripe integration (falls back to mock if not configured)
- **Validation:** Zod (installed, ready for full implementation)

## Getting Started

### Prerequisites
- Node.js 20+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd TripRwanda/web
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Default Accounts

The database auto-seeds with demo accounts on first run:

**Admin Account:**
- Email: `admin@triprwanda.local`
- Password: `Admin123!`
- Access: `/admin` dashboard for approving listings

**Demo Owner Account:**
- Email: `owner@triprwanda.local`
- Password: `Owner123!`
- Access: `/owner` dashboard for managing listings

**Or create your own owner account:**
- Go to `/signup` to register as a property owner
- Instantly create and manage your own listings

## Project Structure

```
web/
├── src/
│   ├── app/              # Next.js app router pages
│   │   ├── admin/        # Admin dashboard
│   │   ├── api/          # API routes
│   │   ├── checkout/     # Payment flow
│   │   ├── listings/     # Browse & view listings
│   │   ├── login/        # Authentication
│   │   ├── owner/        # Property owner portal
│   │   └── logout/       # Sign out
│   └── lib/              # Business logic
│       ├── auth.ts       # Session management
│       ├── db.ts         # Database schema & migrations
│       ├── store.ts      # Data access layer
│       ├── types.ts      # TypeScript types
│       ├── format.ts     # Formatting utilities
│       └── id.ts         # ID generation
├── public/               # Static assets
├── data.sqlite          # SQLite database (auto-generated)
└── package.json
```

## Key Routes

- `/` - Homepage
- `/signup` - Create owner account
- `/login` - Sign in page
- `/logout` - Sign out
- `/listings` - Browse all approved listings
- `/listings/[id]` - View listing details & book
- `/checkout/[paymentId]` - Payment page (Stripe or mock)
- `/owner` - Owner dashboard (view all your listings)
- `/owner/create` - Create new listing (owner only)
- `/owner/billing` - Subscription management
- `/owner/connect/success` - Stripe Connect success
- `/owner/connect/refresh` - Stripe Connect retry
- `/admin` - Approve/reject listings (admin only)
 for bookings
- `/api/pay/stripe/webhook` - Handle Stripe webhook events (automatic payouts)
- `/api/pay/mock` - Mock payment (for testing)
- `/api/owner/create-listing` - Submit new listing
- `/api/owner/pay-subscription` - Create subscription checkout session
- `/api/owner/connect/create-account` - Create Stripe Connect account
- `/api/owner/connect/onboard` - Generate Connect onboarding linkout session
- `/api/pay/stripe/webhook` - Handle Stripe webhook events
- `/api/pay/mock` - Mock payment (for testing)
- `/api/owner/create-listing` - Submit new listing
- `/api/admin/set-status` - Approve/reject listings

## Database Schema

- **users** - Admin and owner accounts (stores Stripe Connect account ID)
- **sessions** - Authentication sessions (7-day expiry)
- **listings** - Property listings with approval workflow
- **listing_photos** - Multiple photos per listing
- **bookings** - Guest reservations
- **payments** - Payment tracking with commission splits
- **owner_subscriptions** - Monthly subscription records ($10/month)
- **platform_settings** - Configurable commission rates (default: 15%)

## How Payments Work 💸

### For Property Owners (Automatic Payouts)

1. **One-Time Setup:**
   - Sign up as an owner (7-day free trial)
   - Connect your Mobile Money or bank account via Stripe Connect
   - Pay $10/month subscription to keep listings active

2. **When a Guest Books:**
   - Guest pays $100 (example)
   - **You automatically receive $85** to your connected account
   - **Platform keeps $15** (15% commission)
   - Money transfers instantly - no manual payouts needed!

3. **Subscription:**
   - $10/month to list properties
   - 7-day free trial for new owners
   - If subscription expires, listings are hidden until payment

### For Platform Owner (You)

1. **Set Up Your Stripe Account:**
   - Go to [Stripe Dashboard](https://dashboard.stripe.com)
   - Settings → Payouts → Add your bank/Mobile Money
   - Stripe transfers your balance automatically

2. **Revenue Streams:**
   - 15% commission on every booking (automatic)
   - $10/month from each property owner (subscription)
   - All money flows through your Stripe account

3. **No Manual Work:**
   - Stripe handles all transfers automatically
   - Owners get their 85% instantly
   - Your 15% stays in your account
   - Monthly payouts to your bank

## Development Scripts

```bash
npm run dev      # Start development server
npm run build    # Create production build
npm start        # Run production server
npm run lint     # Run ESLint
```

## Security Features

✅ Bcrypt password hashing (10 rounds)  
✅ HttpOnly session cookies  
✅ SQL injection prevention (prepared statements)  
✅ Role-based access control (admin/owner)  
✅ Foreign key constraints with CASCADE deletes  

## Deployment

The project is ready to deploy to:
- **Vercel** (recommended for Next.js)
- **Railway**
- **Fly.io**
- Any platform supporting Node.js

### Environment Variables

Copy `.env.example` to `.env.local` and configure:

```bash
cp .env.example .env.localREQUIRED for automatic payouts)

**Required for Production:**
- `NEXT_PUBLIC_APP_URL` - Your app URL (needed for Stripe redirects and Connect onboarding)

**Optional:**
- `SESSION_SECRET` - Random string for session encryption (auto-generated if not set)
- `DATABASE_URL` - Use PostgreSQL URL for production

⚠️ **IMPORTANT:** Without `STRIPE_WEBHOOK_SECRET`, automatic payouts won't work. You must set up a webhook endpoint in Stripe Dashboard pointing to `https://your-domain.com/api/pay/stripe/webhook`
**Optional:**
- `SESSION_SECRET` - Random string for session encryption
- `DATABASE_URL` - Use PostgreSQL URL for production
- `NEXT_PUBLIC_APP_URL` - Your app URL (needed for Stripe redirects)
**Stripe Connect integration** - Automatic payouts to property owners (85/15 split)
- ✅ **Subscription system** - $10/month for owners with 7-day free trial
- ✅ **Commission tracking** - Automatic 15% platform fee on all bookings
- ✅ **Owner billing dashboard** - Manage subscriptions and view payout settings
- ✅ Owner signup/registration flow
- ✅ Stripe payment integration with webhooks
- ✅ Enhanced owner dashboard with listing management
- ✅ Environment variable configuration
- ✅ Owner signup/registration flow
- ✅ Stripe payment integration with webhooks
- ✅ Enhanced owner dashboard with listing management
- ✅ Environment variable configuration
- ✅ Graceful fallback to mock payments when Stripe not configured

## Roadmap

### High Priority
- [ ] Add Zod validation to all API routes
- [ ] Implement proper error boundaries
- [ ] Add rate limiting on auth endpoints
- [ ] Migrate to PostgreSQL for production
- [ ] Add session cleanup cron job
- [ ] Test Stripe webhooks with ngrok/localhost tunnel

### Medium Priority
- [ ] MTN Mobile Money integration
- [ ] Image upload functionality (Cloudinary/S3)
- [ ] Pagination for listings
- [ ] Email notifications (SendGrid/Resend)
- [ ] Booking calendar with visual availability
- [ ] Owner analytics (booking stats, revenue)

### Nice to Have
- [ ] Unit tests
- [ ] Multi-language support (English + Kinyarwanda)
- [ ] PWA support
- [ ] SMS notifications via Twilio
- [ ] Review system

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License - feel free to use this project for learning or commercial purposes.

## Contact

Questions or feedback? Open an issue on GitHub!

---

**Built with ❤️ for Rwanda's tourism ecosystem**
