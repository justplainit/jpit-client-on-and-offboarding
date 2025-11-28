"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";

export default function ProcessSelector() {
  const { data: session } = useSession();

  const processes = [
    {
      title: "New User Onboarding",
      description: "Onboard a new user to the system",
      href: "/new-user-onboarding",
      icon: "👤",
    },
    {
      title: "New PC Onboarding (Existing User)",
      description: "Set up a new PC for an existing user",
      href: "/new-pc-onboarding",
      icon: "💻",
    },
    {
      title: "User Offboarding",
      description: "Offboard a user from the system",
      href: "/user-offboarding",
      icon: "🚪",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">
              Client Onboarding & Offboarding
            </h1>
            <div className="flex items-center space-x-4">
              {session?.user && (
                <>
                  <span className="text-sm text-gray-600">
                    Logged in as: <span className="font-medium">{session.user.name}</span>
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

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Select Process Type
          </h2>
          <p className="text-gray-600">
            Choose the process you want to initiate
          </p>
        </div>

        <div className="mb-6 flex justify-center">
          <Link
            href="/dashboard"
            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg"
          >
            <svg
              className="w-5 h-5 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
            View Dashboard
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {processes.map((process) => (
            <Link
              key={process.href}
              href={process.href}
              className="block bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 border border-gray-200 hover:border-blue-500"
            >
              <div className="text-4xl mb-4">{process.icon}</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {process.title}
              </h3>
              <p className="text-gray-600 text-sm">{process.description}</p>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}

