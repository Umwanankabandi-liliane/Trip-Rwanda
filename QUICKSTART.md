# Quick Start Guide 🚀

Get TripRwanda running in 5 minutes.

## Prerequisites

- Node.js 20+ installed
- npm or yarn
- (Optional) Stripe account for real payments

## Installation

```bash
# Navigate to project
cd TripRwanda/web

# Install dependencies
npm install

# Copy environment template
cp .env.example .env.local

# Start development server
npm run dev
```

Open http://localhost:3000

## Default Accounts

### Admin Access
- Email: `admin@triprwanda.local`
- Password: `Admin123!`
- Go to: http://localhost:3000/admin

### Owner Access
- Email: `owner@triprwanda.local`
- Password: `Owner123!`
- Go to: http://localhost:3000/owner

### Or Create Your Own
- Go to http://localhost:3000/signup
- Register as a property owner
- Start listing immediately

## Key Features to Test

### 1. Browse Listings
👉 http://localhost:3000/listings
- Filter by neighborhood, price
- View listing details
- See booking calendar

### 2. Book a Property (Guest)
👉 Click any listing → Fill booking form
- Select dates
- Enter guest details
- Proceed to checkout
- Pay with mock or Stripe

### 3. Create Listing (Owner)
👉 http://localhost:3000/owner/create
- Fill property details
- Add photo URLs
- Submit for approval
- Status: Pending

### 4. Approve Listings (Admin)
👉 http://localhost:3000/admin
- View pending listings
- Approve or reject
- Manage all properties

## Payment Options

### Option 1: Mock Payments (Default)
No setup needed. Click "Pay now (Mock payment)" on checkout page.

### Option 2: Stripe (Real Payments)

1. Get Stripe test keys: https://dashboard.stripe.com/test/apikeys
2. Add to `.env.local`:
   ```env
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_PUBLISHABLE_KEY=pk_test_...
   ```
3. Restart dev server
4. Test with card: `4242 4242 4242 4242`

Full guide: [STRIPE_SETUP.md](./STRIPE_SETUP.md)

## Common Tasks

### Reset Database
```bash
rm data.sqlite data.sqlite-shm data.sqlite-wal
npm run dev  # Auto-creates fresh DB with seed data
```

### Build for Production
```bash
npm run build
npm start
```

### Check for Errors
```bash
npm run lint
```

## Project Structure

```
web/
├── src/
│   ├── app/           # Pages & routes
│   │   ├── signup/    # User registration
│   │   ├── login/     # Authentication
│   │   ├── owner/     # Owner dashboard
│   │   ├── admin/     # Admin panel
│   │   ├── listings/  # Browse & book
│   │   └── api/       # API endpoints
│   └── lib/           # Business logic
│       ├── auth.ts    # Authentication
│       ├── db.ts      # Database
│       ├── store.ts   # Data access
│       └── stripe.ts  # Payments
├── public/            # Static assets
└── .env.local        # Environment config
```

## Next Steps

1. **Customize branding** - Update colors in `tailwind.config.js`
2. **Add real photos** - Replace demo images with actual property photos
3. **Configure Stripe** - Follow [STRIPE_SETUP.md](./STRIPE_SETUP.md)
4. **Deploy** - Follow [DEPLOYMENT.md](./DEPLOYMENT.md)
5. **Market** - Share with property owners in Kigali!

## Troubleshooting

### Port already in use
```bash
# Kill process on port 3000
npx kill-port 3000
```

### Build errors
```bash
# Clean and rebuild
rm -rf .next node_modules
npm install
npm run build
```

### Database locked
```bash
# Stop all dev servers, then:
rm data.sqlite-shm data.sqlite-wal
```

### Stripe not working
- Check keys in `.env.local`
- Restart dev server
- Verify keys start with `sk_test_` and `pk_test_`

## Getting Help

- 📖 [Full README](./README.md)
- 💳 [Stripe Setup Guide](./STRIPE_SETUP.md)
- 🚀 [Deployment Guide](./DEPLOYMENT.md)
- 🐛 [Open an issue](https://github.com/your-repo/issues)

## Quick Commands

```bash
npm run dev      # Start development server
npm run build    # Production build
npm start        # Run production server
npm run lint     # Check code quality
```

---

**Happy coding! 🇷🇼**
