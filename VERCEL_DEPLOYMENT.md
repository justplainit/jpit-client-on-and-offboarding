# Vercel Deployment Guide

This guide will help you deploy the Client Onboarding & Offboarding system to Vercel.

## Prerequisites

- A GitHub account
- A Vercel account (sign up at [vercel.com](https://vercel.com) - it's free)
- Your repository pushed to GitHub

## Step 1: Push to GitHub

First, make sure your code is pushed to GitHub (see `GITHUB_SETUP.md`).

## Step 2: Deploy to Vercel

### Option A: Deploy via Vercel Dashboard (Recommended)

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click **"Add New..."** → **"Project"**
3. Import your GitHub repository:
   - If this is your first time, connect your GitHub account
   - Select the repository: `jpit-client-on-and-offboarding` (or your repo name)
   - Click **"Import"**

4. Configure the project:
   - **Framework Preset**: Next.js (should be auto-detected)
   - **Root Directory**: `./` (default)
   - **Build Command**: `npm run build` (default)
   - **Output Directory**: `.next` (default)
   - **Install Command**: `npm install` (default)

5. **Add Environment Variables**:
   Click **"Environment Variables"** and add:

   ```
   NEXTAUTH_SECRET=your-secure-random-string-here
   NEXTAUTH_URL=https://your-app-name.vercel.app
   MS_TEAMS_WEBHOOK_URL=your-teams-webhook-url
   ```

   **Important**: 
   - Generate a secure `NEXTAUTH_SECRET` using: `openssl rand -base64 32`
   - Update `NEXTAUTH_URL` after deployment with your actual Vercel URL
   - You can update `NEXTAUTH_URL` after the first deployment

6. Click **"Deploy"**

7. After deployment, update `NEXTAUTH_URL`:
   - Go to your project settings → Environment Variables
   - Update `NEXTAUTH_URL` to your actual Vercel URL (e.g., `https://your-app.vercel.app`)
   - Redeploy if needed

### Option B: Deploy via Vercel CLI

1. Install Vercel CLI:
   ```bash
   npm i -g vercel
   ```

2. Login to Vercel:
   ```bash
   vercel login
   ```

3. Deploy:
   ```bash
   vercel
   ```

4. Follow the prompts and add environment variables when asked.

## Step 3: Configure Environment Variables

After deployment, make sure these environment variables are set in Vercel:

1. Go to your project on Vercel
2. Navigate to **Settings** → **Environment Variables**
3. Add/Update:

   - **NEXTAUTH_SECRET**: A secure random string (generate with `openssl rand -base64 32`)
   - **NEXTAUTH_URL**: Your Vercel deployment URL (e.g., `https://your-app.vercel.app`)
   - **MS_TEAMS_WEBHOOK_URL**: Your MS Teams webhook URL

4. **Redeploy** after adding/updating environment variables

## Step 4: Enable Cron Jobs

The `vercel.json` file is already configured for daily notifications at 9 AM UTC.

To enable cron jobs on Vercel:

1. Go to your project on Vercel
2. Navigate to **Settings** → **Cron Jobs**
3. The cron job should be automatically detected from `vercel.json`
4. Verify it's enabled and scheduled for `0 9 * * *` (9 AM UTC daily)

## Step 5: Test Your Deployment

1. Visit your Vercel URL
2. Test login with demo credentials:
   - Email: `tech1@example.com`
   - Password: `password123`
3. Create a test ticket and verify it appears in the dashboard
4. Test the notification endpoint: `https://your-app.vercel.app/api/notifications/check`

## Troubleshooting

### Login Not Working
- Verify `NEXTAUTH_SECRET` is set correctly
- Verify `NEXTAUTH_URL` matches your Vercel deployment URL exactly
- Check browser console for errors
- Check Vercel function logs

### Notifications Not Sending
- Verify `MS_TEAMS_WEBHOOK_URL` is set correctly
- Check Vercel function logs for errors
- Test the endpoint manually: `https://your-app.vercel.app/api/notifications/check`
- Verify cron job is enabled in Vercel settings

### Build Errors
- Check that all dependencies are in `package.json`
- Verify Node.js version (Vercel auto-detects, but you can set it in settings)
- Check build logs in Vercel dashboard

## Custom Domain (Optional)

To use a custom domain:

1. Go to **Settings** → **Domains**
2. Add your custom domain
3. Follow DNS configuration instructions
4. Update `NEXTAUTH_URL` environment variable to your custom domain

## Continuous Deployment

Vercel automatically deploys when you push to your main branch. To deploy from other branches:

1. Go to **Settings** → **Git**
2. Configure branch deployments as needed

## Monitoring

- View deployment logs in the Vercel dashboard
- Check function logs for API routes
- Monitor cron job execution in **Settings** → **Cron Jobs**

## Security Notes

- Never commit `.env` files to Git
- Use strong, random values for `NEXTAUTH_SECRET`
- Keep your MS Teams webhook URL secure
- Consider enabling Vercel's security features (rate limiting, etc.)

