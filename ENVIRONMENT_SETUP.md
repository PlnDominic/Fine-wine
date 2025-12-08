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

## Current Error:

The application is failing because it cannot resolve the Supabase URL, indicating these environment variables are missing in the Vercel deployment. 