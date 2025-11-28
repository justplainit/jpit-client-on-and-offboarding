import { NextResponse } from "next/server";
import { getAllTickets } from "@/lib/api";
import {
  shouldSendNotification,
  sendTeamsNotification,
  calculateHoursSinceCreation,
} from "@/lib/notifications";

export async function GET() {
  try {
    const tickets = getAllTickets();
    const pendingTickets = tickets.filter((t) => t.status === "pending");

    const notificationsSent: string[] = [];
    const errors: string[] = [];

    for (const ticket of pendingTickets) {
      const hoursSinceCreation = calculateHoursSinceCreation(ticket);

      if (shouldSendNotification(ticket, hoursSinceCreation)) {
        const success = await sendTeamsNotification(ticket);
        if (success) {
          notificationsSent.push(ticket.id);
        } else {
          errors.push(`Failed to send notification for ticket ${ticket.id}`);
        }
      }
    }

    return NextResponse.json({
      success: true,
      checked: pendingTickets.length,
      notificationsSent: notificationsSent.length,
      ticketIds: notificationsSent,
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (error) {
    console.error("Error checking notifications:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

// Allow POST as well for cron jobs
export async function POST() {
  return GET();
}


