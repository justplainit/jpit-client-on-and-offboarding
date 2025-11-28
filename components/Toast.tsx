"use client";

import { useEffect } from "react";

interface ToastProps {
  message: string;
  type: "success" | "error";
  onClose: () => void;
  duration?: number;
}

export default function Toast({ message, type, onClose, duration = 5000 }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [onClose, duration]);

  return (
    <div className="fixed top-4 right-4 z-50 transition-all duration-300 ease-in-out">
      <div
        className={`rounded-lg shadow-lg px-6 py-4 min-w-[300px] max-w-md ${
          type === "success" ? "bg-green-500" : "bg-red-500"
        } text-white`}
      >
        <div className="flex items-center justify-between">
          <p className="font-medium pr-4">{message}</p>
          <button
            onClick={onClose}
            className="flex-shrink-0 text-white hover:text-gray-200 text-xl font-bold leading-none"
            aria-label="Close"
          >
            ×
          </button>
        </div>
      </div>
    </div>
  );
}

