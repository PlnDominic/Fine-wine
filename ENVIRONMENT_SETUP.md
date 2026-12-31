# Environment Variables Setup

## Required Environment Variables

Your application requires the following environment variables to connect to Supabase:

### For Vercel Deployment:

1. **NEXT_PUBLIC_SUPABASE_URL**
   - Your Supabase project URL
   - Format: `https://your-project-id.supabase.co`

2. **NEXT_PUBLIC_SUPABASE_ANON_KEY**
   - Your Supabase anonymous/public key
   - This is safe to expose in the browser

## How to Add in Vercel:

1. Go to: https://vercel.com/dominic-kudoms-projects/fine-wine/settings/environment-variables
2. Click "Add New"
3. Add both variables above
4. Redeploy the application

## How to Find Your Supabase Credentials:

1. Go to https://supabase.com/dashboard
2. Select your project
3. Go to Settings → API
4. Copy the Project URL and anon/public key

## For Local Development:

Create a `.env.local` file in your project root with:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

## Database Setup

1. Use a Supabase project that is only for this app.
2. Open **SQL Editor**, paste all of `supabase/init.sql` and run it. It is safe to run again and deletes no data.
3. Under **Authentication → URL Configuration**, set **Site URL** to your deployed address, and add `<your address>/reset-password/confirm` to **Redirect URLs** so password reset links work.

Run `supabase/init.sql` again whenever an update changes it, before deploying that update.

Sign-up is open to anyone who reaches the app. Each user sees only their own clients, sales, payments and files; the list of wine names is shared. To stop new sign-ups, turn off **Allow new users to sign up** under **Authentication → Sign In / Providers**.
