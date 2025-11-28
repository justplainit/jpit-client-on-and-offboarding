import { ProcessTicket } from "@/types";

const MS_TEAMS_WEBHOOK_URL =
  process.env.MS_TEAMS_WEBHOOK_URL ||
  "https://justplainitsa.webhook.office.com/webhookb2/02ea2eda-7f2f-4eef-943b-2971ebdc23da@c162e6ea-37a7-4677-a220-f5952d5e111a/IncomingWebhook/ea413c058e5f4e489d0555eeaebad665/048c4d68-6ed3-4e2c-8751-e9a0ce18bbf9/V2xPAmdXkn3PUwTIZ-lwIEaPfrrGfMXP7P5bhH-y-qP8U1";

export interface NotificationRecord {
  ticketId: string;
  lastNotified: string; // ISO date string
}

// In-memory store for notification tracking (in production, use a database)
let notificationHistory: NotificationRecord[] = [];

export function getProcessTypeLabel(type: string): string {
  switch (type) {
    case "NEW_USER":
      return "New User Onboarding";
    case "NEW_PC":
      return "New PC Onboarding";
    case "USER_OFFBOARDING":
      return "User Offboarding";
    default:
      return type;
  }
}

export function getTicketDetails(ticket: ProcessTicket): {
  name: string;
  subtitle: string;
  date: string;
} {
  if (ticket.processType === "NEW_USER") {
    return {
      name: ticket.fullName,
      subtitle: ticket.jobTitle,
      date: ticket.startDate,
    };
  } else if (ticket.processType === "NEW_PC") {
    return {
      name: ticket.existingUserName,
      subtitle: `New Device: ${ticket.newDeviceName}`,
      date: ticket.createdAt,
    };
  } else {
    return {
      name: ticket.fullName,
      subtitle: ticket.email,
      date: ticket.lastWorkingDay,
    };
  }
}

export function calculateHoursSinceCreation(ticket: ProcessTicket): number {
  const createdAt = new Date(ticket.createdAt);
  const now = new Date();
  const diffMs = now.getTime() - createdAt.getTime();
  return Math.floor(diffMs / (1000 * 60 * 60)); // Convert to hours
}

export function shouldSendNotification(
  ticket: ProcessTicket,
  hoursSinceCreation: number
): boolean {
  // Only notify for pending tasks
  if (ticket.status !== "pending") {
    return false;
  }

  // Only notify if task is older than 24 hours
  if (hoursSinceCreation < 24) {
    return false;
  }

  // Check if we've already notified today
  const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
  const lastNotified = notificationHistory.find(
    (n) => n.ticketId === ticket.id
  );

  if (lastNotified && lastNotified.lastNotified.startsWith(today)) {
    return false; // Already notified today
  }

  return true;
}

export async function sendTeamsNotification(
  ticket: ProcessTicket
): Promise<boolean> {
  const details = getTicketDetails(ticket);
  const hoursSinceCreation = calculateHoursSinceCreation(ticket);
  const daysOverdue = Math.floor(hoursSinceCreation / 24);

  const message = {
    "@type": "MessageCard",
    "@context": "https://schema.org/extensions",
    summary: `Overdue Task: ${getProcessTypeLabel(ticket.processType)}`,
    themeColor: "FF6B6B",
    title: `⚠️ Overdue Task Alert`,
    sections: [
      {
        activityTitle: `${getProcessTypeLabel(ticket.processType)}`,
        activitySubtitle: `Overdue by ${daysOverdue} day${daysOverdue > 1 ? "s" : ""}`,
        facts: [
          {
            name: "Company:",
            value: ticket.companyName,
          },
          {
            name: "Name:",
            value: details.name,
          },
          {
            name: "Status:",
            value: "Pending",
          },
          {
            name: "Priority:",
            value: ticket.priority,
          },
          {
            name: "Created:",
            value: new Date(ticket.createdAt).toLocaleString(),
          },
          {
            name: "Hours Overdue:",
            value: `${hoursSinceCreation} hours`,
          },
        ],
        markdown: true,
      },
    ],
    potentialAction: [
      {
        "@type": "OpenUri",
        name: "View Dashboard",
        targets: [
          {
            os: "default",
            uri: process.env.NEXTAUTH_URL
              ? `${process.env.NEXTAUTH_URL}/dashboard`
              : "http://localhost:3000/dashboard",
          },
        ],
      },
    ],
  };

  try {
    const response = await fetch(MS_TEAMS_WEBHOOK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(message),
    });

    if (response.ok) {
      // Record that we sent a notification today
      const today = new Date().toISOString();
      const existingIndex = notificationHistory.findIndex(
        (n) => n.ticketId === ticket.id
      );

      if (existingIndex >= 0) {
        notificationHistory[existingIndex].lastNotified = today;
      } else {
        notificationHistory.push({
          ticketId: ticket.id,
          lastNotified: today,
        });
      }

      return true;
    } else {
      console.error(
        `Failed to send Teams notification: ${response.status} ${response.statusText}`
      );
      return false;
    }
  } catch (error) {
    console.error("Error sending Teams notification:", error);
    return false;
  }
}

export function getNotificationHistory(): NotificationRecord[] {
  return [...notificationHistory];
}

export function clearNotificationHistory(): void {
  notificationHistory = [];
}


