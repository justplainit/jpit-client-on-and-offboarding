"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { getAllTickets } from "@/lib/api";
import { ProcessTicket } from "@/types";

export default function DashboardPage() {
  const { data: session } = useSession();
  const [tickets, setTickets] = useState<ProcessTicket[]>([]);
  const [filter, setFilter] = useState<"all" | "pending" | "completed">("all");

  useEffect(() => {
    const allTickets = getAllTickets();
    setTickets(allTickets);
  }, []);

  const filteredTickets = tickets.filter((ticket) => {
    if (filter === "all") return true;
    return ticket.status === filter;
  });

  const sortedTickets = [...filteredTickets].sort((a, b) => {
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const getProcessTypeLabel = (type: string) => {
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
  };

  const getPriorityBadge = (priority: string) => {
    return priority === "High" ? (
      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
        High Priority
      </span>
    ) : (
      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
        Standard
      </span>
    );
  };

  const getStatusBadge = (status?: string) => {
    if (status === "pending") {
      return (
        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
          To-Do
        </span>
      );
    }
    return (
      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
        Completed
      </span>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getTicketDetails = (ticket: ProcessTicket) => {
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
  };

  const pendingCount = tickets.filter((t) => t.status === "pending").length;
  const completedCount = tickets.filter((t) => t.status === "completed").length;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="text-blue-600 hover:text-blue-700 font-medium">
              ← Back to Home
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">
              Dashboard - All Tasks
            </h1>
            <div className="flex items-center space-x-4">
              {session?.user && (
                <>
                  <span className="text-sm text-gray-600">
                    {session.user.name}
                  </span>
                  <button
                    onClick={() => signOut({ callbackUrl: "/login" })}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    Logout
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filter Tabs */}
        <div className="mb-6">
          <div className="flex space-x-4 border-b border-gray-200">
            <button
              onClick={() => setFilter("all")}
              className={`px-4 py-2 font-medium text-sm ${
                filter === "all"
                  ? "text-blue-600 border-b-2 border-blue-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              All ({tickets.length})
            </button>
            <button
              onClick={() => setFilter("pending")}
              className={`px-4 py-2 font-medium text-sm ${
                filter === "pending"
                  ? "text-blue-600 border-b-2 border-blue-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              To-Do ({pendingCount})
            </button>
            <button
              onClick={() => setFilter("completed")}
              className={`px-4 py-2 font-medium text-sm ${
                filter === "completed"
                  ? "text-blue-600 border-b-2 border-blue-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Completed ({completedCount})
            </button>
          </div>
        </div>

        {/* Task List */}
        {sortedTickets.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <p className="text-gray-500 text-lg">
              {filter === "all"
                ? "No tasks found. Create your first task to get started!"
                : filter === "pending"
                ? "No pending tasks. Great job!"
                : "No completed tasks yet."}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedTickets.map((ticket) => {
              const details = getTicketDetails(ticket);
              return (
                <div
                  key={ticket.id}
                  className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {getProcessTypeLabel(ticket.processType)}
                        </h3>
                        {getStatusBadge(ticket.status)}
                        {getPriorityBadge(ticket.priority)}
                      </div>
                      <div className="space-y-1 mb-3">
                        <p className="text-sm text-gray-600">
                          <span className="font-medium">Company:</span> {ticket.companyName}
                        </p>
                        <p className="text-sm text-gray-600">
                          <span className="font-medium">Name:</span> {details.name}
                        </p>
                        {details.subtitle && (
                          <p className="text-sm text-gray-600">
                            <span className="font-medium">
                              {ticket.processType === "NEW_USER"
                                ? "Job Title:"
                                : ticket.processType === "NEW_PC"
                                ? "Device:"
                                : "Email:"}
                            </span>{" "}
                            {details.subtitle}
                          </p>
                        )}
                        <p className="text-sm text-gray-600">
                          <span className="font-medium">
                            {ticket.processType === "NEW_USER"
                              ? "Start Date:"
                              : ticket.processType === "NEW_PC"
                              ? "Created:"
                              : "Last Working Day:"}
                          </span>{" "}
                          {ticket.processType === "NEW_USER" || ticket.processType === "USER_OFFBOARDING"
                            ? new Date(details.date).toLocaleDateString()
                            : formatDate(details.date)}
                        </p>
                        {ticket.notes && (
                          <p className="text-sm text-gray-600 mt-2">
                            <span className="font-medium">Notes:</span> {ticket.notes}
                          </p>
                        )}
                        {ticket.ateraTicketLink && (
                          <p className="text-sm text-gray-600 mt-2">
                            <span className="font-medium">Atera Ticket:</span>{" "}
                            <a
                              href={ticket.ateraTicketLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:text-blue-800 underline"
                            >
                              View Ticket
                            </a>
                          </p>
                        )}
                      </div>
                      <p className="text-xs text-gray-400">
                        Created: {formatDate(ticket.createdAt)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

