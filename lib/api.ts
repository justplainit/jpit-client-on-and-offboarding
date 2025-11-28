import { ProcessTicket } from "@/types";

// Simple in-memory store for demo purposes
let tickets: ProcessTicket[] = [];

export function saveTicket(ticket: ProcessTicket): void {
  tickets.push(ticket);
}

export function getAllTickets(): ProcessTicket[] {
  // Ensure backward compatibility - set default status for tickets without status
  return tickets.map(ticket => ({
    ...ticket,
    status: ticket.status || "completed"
  }));
}

export function getTicketById(id: string): ProcessTicket | undefined {
  return tickets.find(t => t.id === id);
}

// Helper to generate unique IDs
export function generateId(): string {
  return `ticket-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

