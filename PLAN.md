# ScanClean - Development Plan

**Project:** ScanClean - Healthy Grocery Shopping Assistant
**Created:** 2026-03-17
**Target Launch:** Q2 2026 (8-12 weeks MVP)

## Quick Reference

### Tech Stack
- **Frontend:** Next.js 15, React 19, TypeScript, Tailwind CSS
- **UI:** shadcn/ui (health & wellness theme)
- **State:** Zustand + React Query
- **Backend:** Next.js API Routes
- **Database:** Supabase (PostgreSQL)
- **Auth:** Supabase Auth (email/password + OAuth)
- **AI:** OpenRouter API (GPT-4o-mini, Claude Haiku)
- **Data:** Open Food Facts + USDA FDC API
- **Payment:** Lemon Squeezy
- **Hosting:** Vercel

### Color Palette (Health & Wellness)
- Primary: Fresh Green (#4ADE80)
- Secondary: Earth Brown/Purple (#A78BFA)
- Accent: Leaf Green (#22C55E)
- Background: Cream (#FEF9F0)
- Text: Dark Forest (#1A2E1A)

### MVP Features
1. Barcode Scanner (HTML5 QR Scanner)
2. AI Ingredient Analysis (additives, sugars, UPF flags)
3. Product Recommendations (healthier alternatives)
4. User Accounts (Supabase Auth)
5. Payment Integration (Lemon Squeezy)

### Development Phases

#### Week 1-2: Foundation
- [x] Initialize Next.js project
- [ ] Configure Tailwind with custom theme
- [ ] Set up shadcn/ui
- [ ] Create database schema
- [ ] Set up Supabase client

#### Week 3-4: Core Features
- [ ] Barcode scanner integration
- [ ] Open Food Facts API
- [ ] Product database setup
- [ ] Ingredient parsing

#### Week 5-6: AI Features
- [ ] OpenRouter integration
- [ ] Ingredient analysis prompts
- [ ] Product recommendations
- [ ] Embedding-based search

#### Week 7-8: User Features
- [ ] Authentication flow
- [ ] User profiles
- [ ] Scan history
- [ ] Dietary preferences

#### Week 9-10: Monetization
- [ ] Lemon Squeezy setup
- [ ] Subscription logic
- [ ] Webhook handlers

#### Week 11-12: Launch
- [ ] Testing
- [ ] Performance optimization
- [ ] Landing page
- [ ] Documentation
- [ ] Deploy to production

*See original plan document for full details*
