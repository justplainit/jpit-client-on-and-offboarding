This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

**📖 See [VERCEL_DEPLOYMENT.md](./VERCEL_DEPLOYMENT.md) for detailed deployment instructions.**

### Quick Deploy

1. Push your code to GitHub
2. Import your repository on [Vercel](https://vercel.com)
3. Add environment variables (see `VERCEL_DEPLOYMENT.md`)
4. Deploy!

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Notification System

The application includes an automated notification system that sends MS Teams alerts for overdue tasks.

### How It Works

- Tasks with status "pending" that are older than 24 hours will trigger notifications
- Notifications are sent once per day until the task is completed
- Notifications are sent to MS Teams via webhook

### Setting Up Automated Notifications

To enable daily automated notifications, you need to set up a scheduled job that calls the notification endpoint:

#### Option 1: Vercel Cron Jobs (Recommended for Vercel deployments)

Create a `vercel.json` file in the root directory:

```json
{
  "crons": [
    {
      "path": "/api/notifications/check",
      "schedule": "0 9 * * *"
    }
  ]
}
```

This runs daily at 9 AM UTC. Adjust the schedule as needed using [cron syntax](https://crontab.guru/).

#### Option 2: External Cron Service

Use a service like [cron-job.org](https://cron-job.org) or [EasyCron](https://www.easycron.com):

1. Create a new cron job
2. Set the URL to: `https://your-domain.com/api/notifications/check`
3. Set schedule to run daily (e.g., 9:00 AM)
4. Save and activate

#### Option 3: Manual Testing

You can manually trigger notifications by visiting:
```
https://your-domain.com/api/notifications/check
```

Or using curl:
```bash
curl https://your-domain.com/api/notifications/check
```

### Notification Details

Notifications include:
- Task type and company name
- User/device details
- Priority level
- Hours/days overdue
- Link to dashboard

### Authentication

The notification endpoint is currently public. For production, consider adding authentication to the endpoint.
