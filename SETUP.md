# NexGen Connect - Setup Guide

A university collaboration platform built with React + Supabase.

## Prerequisites

- **Node.js** (v18 or later) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js)
- **Git** - [Download](https://git-scm.com/)
- A free **Supabase** account - [Sign up](https://supabase.com)

## Step 1: Clone the Repository

```bash
git clone https://github.com/bharathyahoo/Nexgenconnect.git
cd Nexgenconnect
```

## Step 2: Install Dependencies

```bash
npm install
```

## Step 3: Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click **"New Project"**
3. Choose an organization, give the project a name (e.g., `nexgenconnect`), set a database password, and pick a region close to you
4. Wait for the project to finish setting up (~2 minutes)

## Step 4: Get Your Supabase Credentials

1. In your Supabase project dashboard, go to **Settings** (gear icon) > **API**
2. Copy the **Project URL** (looks like `https://xxxxx.supabase.co`)
3. Copy the **anon public** key (under "Project API keys")

## Step 5: Configure Environment Variables

Create a `.env` file in the project root:

```
VITE_SUPABASE_URL=https://your-project-url.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

Replace the values with the ones you copied in Step 4.

## Step 6: Set Up the Database

In your Supabase dashboard, go to **SQL Editor** (left sidebar).

Run these SQL files **in order** (copy-paste the contents from each file):

### 6a. Run `supabase/schema.sql`
This creates all the database tables, security policies, and triggers.

### 6b. Run `supabase/seed.sql`
This inserts demo data (sample users, projects, events, travel routes) so the app looks populated.

## Step 7: Configure Supabase Auth Settings

In your Supabase dashboard:

1. Go to **Authentication** (left sidebar) > **Providers** > **Email**
2. **Turn OFF** "Confirm email" (toggle it off)
   - This lets users log in immediately after registering without needing email verification
   - Important for demo/development purposes
3. Go to **Authentication** > **Rate Limits**
   - Increase the email rate limit to **30** (default is very low)

## Step 8: Run the Application

```bash
npm run dev
```

The app will start at [http://localhost:5173](http://localhost:5173)

## Step 9: Create Your Account

1. Open the app in your browser
2. Click **"Register here"** on the login page
3. Fill in your details using a **real email address** (Gmail, Outlook, etc.)
   - Supabase rejects fake domains like `test.com`
4. Set a password (minimum 6 characters)
5. Click **Create Account**
6. You'll be redirected to the home page

## How It Works

- **Your account** is created through Supabase Auth (real authentication)
- **Demo users** (Sarah Chen, Michael Torres, Priya Sharma) appear in the Discover page, Projects, Events, etc. - these are display-only and can't be logged into
- **All data** (projects, events, connections, messages, travel routes) is stored in Supabase PostgreSQL
- **Real-time features**: Create projects, register for events, send messages, create travel routes - all persisted to the database

## Project Structure

```
Nexgenconnect/
├── src/
│   ├── app/
│   │   ├── components/     # Reusable UI components
│   │   ├── context/        # React Context (Auth, Data, Theme)
│   │   │   ├── AuthContext.tsx    # Supabase Auth (login, register, profile)
│   │   │   ├── DataContext.tsx    # Supabase CRUD (projects, events, etc.)
│   │   │   └── ThemeContext.tsx   # Dark/light mode
│   │   ├── pages/          # Page components (Home, Discover, Projects, etc.)
│   │   └── App.tsx         # Router and providers
│   ├── lib/
│   │   └── supabase.ts     # Supabase client initialization
│   └── main.tsx
├── supabase/
│   ├── schema.sql          # Database tables and security policies
│   ├── cleanup.sql         # Reset script (clears all data)
│   └── seed.sql            # Demo data
├── .env                    # Your Supabase credentials (not in git)
└── package.json
```

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS v4
- **UI Components**: Radix UI, Lucide Icons, Recharts
- **Backend**: Supabase (PostgreSQL + Auth + Row Level Security)
- **Routing**: React Router 7

## Troubleshooting

### "Invalid email" during registration
Use a real email domain (gmail.com, outlook.com, etc.). Supabase validates email domains.

### "Email rate limit exceeded"
Go to Supabase Dashboard > Authentication > Rate Limits and increase the limit.

### "Database error querying schema"
Run `supabase/cleanup.sql` in the SQL Editor first, then re-run `schema.sql` and `seed.sql`.

### App shows empty pages after login
Make sure you ran both `schema.sql` and `seed.sql` in the Supabase SQL Editor.

### Login doesn't work for demo users (Sarah, Michael, Priya)
These are display-only profiles. Create your own account through the Register page.
