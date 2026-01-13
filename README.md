# TaxVig - GST Reconciliation Platform

AI-powered GST reconciliation and ITC recovery platform for Indian businesses.

## Tech Stack

- **Frontend**: Next.js 15 (App Router), Tailwind CSS, Lucide React Icons, Shadcn UI
- **Backend/DB**: Supabase (PostgreSQL, Auth, Storage)
- **Excel Logic**: SheetJS (XLSX)

## Features

### Core Reconciliation Engine
- **GSTR-2B vs Books**: Match Tally/Excel purchases with Government GSTR-2B
- **Fuzzy Matching**: Handles typos, formatting differences (INV/001 vs INV-001)
- **Smart Detection**: Identifies perfect matches, partial matches, and missing invoices

### Wealth Dashboard
- **Potential Tax Recovery**: Shows total ₹ value of missing invoices
- **Risk Metrics**: Notice risk level based on 3B vs 2B gaps
- **Action Center**: Vendor-wise mismatch tracking with WhatsApp reminders

### IMS (Invoice Management System)
- Accept, Reject, and Pending actions for invoices
- Export IMS JSON for direct GST portal upload
- 2026 compliance ready

## Getting Started

### Prerequisites
- Node.js 18+ 
- Supabase account (free tier works!)

### Installation

1. Install dependencies:
```bash
npm install
```

2. **Configure Supabase:**

   **Create Project:**
   - Go to https://supabase.com
   - Create new project (name: taxvig)
   - Choose region: Southeast Asia (Singapore)
   - Save your database password!

   **Get Your Keys:**
   - Go to Project Settings → API
   - Copy: Project URL, anon key, service_role key

   **Setup Database:**
   - Go to SQL Editor
   - Copy contents of `supabase-schema.sql`
   - Paste and run it

   **Setup Storage:**
   - Go to Storage
   - Create bucket named: `invoices`
   - Keep it private (public: OFF)

3. Update `.env.local` with your Supabase credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
taxvig/
├── app/                    # Next.js 15 App Router
│   ├── dashboard/         # Main dashboard
│   ├── clients/           # Client management
│   ├── reconcile/         # Reconciliation engine
│   ├── ims/              # Invoice Management System
│   ├── reports/          # Report generation
│   └── settings/         # User settings
├── components/
│   ├── ui/               # Shadcn UI components
│   └── app-sidebar.tsx   # Main navigation
├── lib/
│   ├── supabase.ts       # Supabase client
│   ├── supabase-helpers.ts  # Database operations
│   ├── fuzzy-matcher.ts  # Fuzzy matching algorithms
│   ├── reconciliation-engine.ts  # Core matching logic
│   └── excel-parser.ts   # Excel file handling
└── types/
    └── index.ts          # TypeScript definitions
```

## Supabase Schema

```
users
  - id, email, display_name, subscription_status
  - ca_firm_name, ca_firm_gstin, ca_firm_phone

clients
  - id, user_id, gstin, legal_name
  - financial_year, status

period_data
  - id, client_id, period (YYYY-MM)
  - tally_data (JSONB), govt_data_2b (JSONB)
  - reconciliation_results, reconciliation_summary
```

## Why Supabase?

- **Free Tier**: No credit card needed
- **Storage Included**: Upload Excel files without billing
- **PostgreSQL**: Powerful relational database
- **Row Level Security**: Built-in data protection
- **Real-time**: Optional real-time subscriptions
- **Auth Built-in**: Email/password, OAuth ready

## Development Roadmap

- [x] Project setup with Next.js 15
- [x] Supabase integration
- [x] Database schema
- [x] Sidebar navigation
- [x] Dashboard with wealth metrics
- [x] File upload interface
- [x] Fuzzy matching engine
- [x] Core reconciliation logic
- [ ] Smart mapper UI for Excel headers
- [ ] Authentication flow
- [ ] Client management CRUD
- [ ] WhatsApp integration
- [ ] IMS actions implementation
- [ ] Report generation
- [ ] GSTR-1 vs 3B reconciliation
- [ ] Rule 88D compliance check

## License

Proprietary - All rights reserved
