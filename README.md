# ScanClean

<div align="center">
  <img src="public/icon-192.png" alt="ScanClean Logo" width="100" height="100">

  # ScanClean - Healthy Grocery Scanner

  **Instantly identify additives, hidden sugars, and ultra-processed ingredients in your groceries.**

  [![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat&logo=next.js)](https://nextjs.org/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat&logo=typescript)](https://www.typescriptlang.org/)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8?style=flat&logo=tailwind-css)](https://tailwindcss.com/)
  [![License](https://img.shields.io/badge/License-Private-red)](LICENSE)

</div>

---

## Overview

ScanClean is a web-first mobile application that helps consumers find and purchase healthy, additive-free groceries. Users scan product barcodes to receive instant health analysis, additive warnings, and healthier alternative recommendations.

### Key Features

- **📱 Barcode Scanner** - Camera-based UPC/EAN scanning with instant results
- **🤖 AI Ingredient Analysis** - Identifies artificial dyes, hidden sugars, preservatives, and ultra-processed indicators
- **🍃 Health Scoring** - 0-100 score with clear grades (A-F)
- **🔄 Product Alternatives** - Healthier alternatives for scanned products
- **💰 Store Comparison** - Price and availability across multiple stores (coming soon)
- **👤 User Accounts** - Save scan history, set dietary preferences
- **💳 Subscription** - Paid-only model ($2.99/month or $19.99/year)

---

## Tech Stack

| Component | Technology |
|-----------|------------|
| Frontend | Next.js 15, React 19, TypeScript |
| Styling | Tailwind CSS v4, shadcn/ui |
| State | Zustand, React Query |
| Backend | Next.js API Routes (Edge) |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth |
| AI | OpenRouter API (GPT-4o-mini, Claude Haiku) |
| Product Data | Open Food Facts API, USDA FDC API |
| Payments | Lemon Squeezy |
| Hosting | Vercel |

---

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- A Supabase account ([sign up free](https://supabase.com))
- An OpenRouter API key ([get key](https://openrouter.ai))
- (Optional) Lemon Squeezy account for payments

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd scanclean-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```

   Edit `.env.local` with your values:
   ```env
   # Supabase
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

   # OpenRouter
   OPENROUTER_API_KEY=your_openrouter_api_key

   # Lemon Squeezy
   NEXT_PUBLIC_LEMON_SQUEEZY_STORE_URL=your_store_url
   LEMON_SQUEEZY_API_KEY=your_api_key
   LEMON_SQUEEZY_WEBHOOK_SECRET=your_webhook_secret

   # Application
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

4. **Set up Supabase database**
   - Go to your Supabase project → SQL Editor
   - Run the SQL from `supabase/schema.sql`

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000)

---

## Project Structure

```
scanclean-app/
├── app/                      # Next.js App Router
│   ├── api/                  # API routes
│   │   ├── scan/             # Barcode scanning endpoint
│   │   └── products/         # Product search endpoint
│   ├── layout.tsx            # Root layout
│   ├── page.tsx              # Home page
│   └── globals.css           # Global styles with theme
├── components/               # React components
│   ├── scanner/              # Barcode scanner components
│   ├── dashboard/            # Dashboard components
│   └── ui/                   # shadcn/ui components
├── lib/                      # Utility libraries
│   ├── supabase.ts           # Supabase client
│   ├── openrouter.ts         # AI client
│   ├── openfoodfacts.ts      # Product data API
│   └── utils.ts              # Utilities
├── types/                    # TypeScript types
├── supabase/                 # Database schema
├── public/                   # Static assets
│   └── manifest.json         # PWA manifest
└── package.json
```

---

## API Reference

### POST /api/scan

Scan a product barcode.

**Query Parameters:**
- `barcode` (string, required): UPC/EAN barcode

**Response:**
```json
{
  "success": true,
  "data": {
    "product": { ... },
    "alternatives": [ ... ],
    "analysis": { ... }
  }
}
```

### GET /api/products/search

Search for products by name.

**Query Parameters:**
- `q` (string, required): Search query (min 3 chars)
- `page` (number, optional): Page number (default: 1)

**Response:**
```json
{
  "success": true,
  "data": {
    "products": [ ... ],
    "page": 1,
    "pages": 5
  }
}
```

---

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project in [Vercel](https://vercel.com/new)
3. Add environment variables
4. Deploy!

### Environment Variables for Production

```env
NEXT_PUBLIC_SUPABASE_URL=***
NEXT_PUBLIC_SUPABASE_ANON_KEY=***
OPENROUTER_API_KEY=***
NEXT_PUBLIC_LEMON_SQUEEZY_STORE_URL=***
LEMON_SQUEEZY_API_KEY=***
LEMON_SQUEEZY_WEBHOOK_SECRET=***
NEXT_PUBLIC_APP_URL=https://your-domain.com
```

---

## Development

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

### Adding New Components

```bash
# UI components using shadcn/ui
npx shadcn@latest add button card input

# Custom components
# Create in components/ directory
```

---

## Database Schema

Key tables:
- `users` - User profiles and dietary preferences
- `products` - Cached product data from Open Food Facts
- `scans` - User scan history
- `favorites` - Saved products
- `subscriptions` - Lemon Squeezy subscriptions

See `supabase/schema.sql` for full schema.

---

## License

This project is private and proprietary.

---

## Support

For issues or questions, please open an issue in the repository.

---

**Made with ❤️ for health-conscious shoppers**
