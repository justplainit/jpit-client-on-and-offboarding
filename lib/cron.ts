/**
 * This file contains helper functions for setting up scheduled notifications.
 * 
 * To set up daily notifications, you can:
 * 
 * 1. Use Vercel Cron Jobs (if deployed on Vercel):
 *    Add to vercel.json:
 *    {
 *      "crons": [{
 *        "path": "/api/notifications/check",
 *        "schedule": "0 9 * * *"
 *      }]
 *    }
 *    This runs daily at 9 AM UTC.
 * 
 * 2. Use a cron service like cron-job.org or EasyCron:
 *    Set up a scheduled HTTP request to:
 *    https://your-domain.com/api/notifications/check
 *    Schedule: Daily at your preferred time
 * 
 * 3. Use a server cron job (if self-hosted):
 *    Add to crontab:
 *    0 9 * * * curl https://your-domain.com/api/notifications/check
 * 
 * 4. Use a Node.js scheduler like node-cron (for development):
 *    See setup instructions in README
 */

export const NOTIFICATION_CHECK_ENDPOINT = "/api/notifications/check";


