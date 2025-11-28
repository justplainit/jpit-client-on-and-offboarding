"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import StepIndicator from "@/components/StepIndicator";
import ChecklistBlock from "@/components/ChecklistBlock";
import Toast from "@/components/Toast";
import { saveTicket, generateId } from "@/lib/api";
import { UserOffboardingTicket } from "@/types";

const schema = z
  .object({
    companyName: z.string().min(1, "Company name is required"),
    fullName: z.string().min(1, "Full name is required"),
    email: z.string().email("Invalid email address"),
    lastWorkingDay: z.string().min(1, "Last working day is required"),
    reason: z.enum(["Resigned", "Dismissed", "Contract ended", "Other"]),
    reasonDetail: z.string().optional(),
    checklistFile: z.any().refine((file) => file && file.length > 0, {
      message: "Please upload a PDF file",
    }),
    checklistConfirmed: z.boolean().refine((val) => val === true, {
      message: "You must confirm that the checklist has been fully and accurately completed.",
    }),
    priority: z.enum(["Standard", "High"]),
    notes: z.string().optional(),
    ateraTicketLink: z.string().url("Please enter a valid URL").optional().or(z.literal("")),
  })
  .refine(
    (data) => {
      if (data.reason === "Other") {
        return data.reasonDetail && data.reasonDetail.length > 0;
      }
      return true;
    },
    {
      message: "Please provide reason details",
      path: ["reasonDetail"],
    }
  );

type FormData = z.infer<typeof schema>;

export default function UserOffboardingPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "error">("success");
  const [checklistFile, setChecklistFile] = useState<File | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      priority: "Standard",
      reason: "Resigned",
    },
  });

  const reason = watch("reason");

  const steps = ["Process Type", "Details", "Checklists", "Review"];

  const onSubmit = (data: FormData) => {
    try {
      const ticket: UserOffboardingTicket = {
        id: generateId(),
        processType: "USER_OFFBOARDING",
        createdAt: new Date().toISOString(),
        companyName: data.companyName,
        fullName: data.fullName,
        email: data.email,
        lastWorkingDay: data.lastWorkingDay,
        reason: data.reason,
        reasonDetail: data.reasonDetail,
        offboardingChecklist: {
          checklistType: "User Offboarding",
          checklistFileName: checklistFile?.name,
          confirmed: data.checklistConfirmed,
        },
        priority: data.priority,
        notes: data.notes,
        ateraTicketLink: data.ateraTicketLink || undefined,
        status: "completed",
      };

      saveTicket(ticket);

      setToastMessage("User offboarding created successfully.");
      setToastType("success");
      setShowToast(true);

      setTimeout(() => {
        router.push("/");
      }, 3000);
    } catch (error) {
      setToastMessage("An error occurred while saving the ticket.");
      setToastType("error");
      setShowToast(true);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="text-blue-600 hover:text-blue-700 font-medium">
              ← Back to Home
            </Link>
            <h1 className="text-xl font-bold text-gray-900">
              Client Onboarding & Offboarding
            </h1>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-md p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            User Offboarding
          </h2>

          <StepIndicator steps={steps} currentStep={currentStep} />

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* SECTION A: User Offboarding */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Section A: User Offboarding
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Company Name *
                  </label>
                  <input
                    type="text"
                    {...register("companyName")}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {errors.companyName && (
                    <p className="mt-1 text-sm text-red-600">{errors.companyName.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name of user being offboarded *
                  </label>
                  <input
                    type="text"
                    {...register("fullName")}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-sm text-red-600">{errors.fullName.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email address *
                  </label>
                  <input
                    type="email"
                    {...register("email")}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {errors.email && (
                    <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Last Working Day *
                  </label>
                  <input
                    type="date"
                    {...register("lastWorkingDay")}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {errors.lastWorkingDay && (
                    <p className="mt-1 text-sm text-red-600">{errors.lastWorkingDay.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Reason *
                  </label>
                  <select
                    {...register("reason")}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Resigned">Resigned</option>
                    <option value="Dismissed">Dismissed</option>
                    <option value="Contract ended">Contract ended</option>
                    <option value="Other">Other</option>
                  </select>
                  {reason === "Other" && (
                    <div className="mt-2">
                      <input
                        type="text"
                        {...register("reasonDetail")}
                        placeholder="Please specify"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      {errors.reasonDetail && (
                        <p className="mt-1 text-sm text-red-600">{errors.reasonDetail.message}</p>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4">
                <ChecklistBlock
                  checklistType="User Offboarding"
                  huduLink="https://hudu.example.com/checklist/user-offboarding"
                  register={register}
                  errors={errors}
                  watch={watch}
                  onFileChange={setChecklistFile}
                />
              </div>
            </div>

            {/* Priority and Notes */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Additional Information
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Priority *
                  </label>
                  <select
                    {...register("priority")}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Standard">Standard</option>
                    <option value="High">High Priority</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Additional Notes (Optional)
                  </label>
                  <textarea
                    {...register("notes")}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., User needs access to Finance shared mailbox"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Atera Ticket Link (Optional)
                  </label>
                  <input
                    type="url"
                    {...register("ateraTicketLink")}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="https://app.atera.com/tickets/..."
                  />
                  {errors.ateraTicketLink && (
                    <p className="mt-1 text-sm text-red-600">{errors.ateraTicketLink.message}</p>
                  )}
                  <p className="mt-1 text-xs text-gray-500">
                    Paste the Atera ticket link for cross-referencing
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-4 pt-6">
              <Link
                href="/"
                className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </Link>
              <button
                type="submit"
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                Submit
              </button>
            </div>
          </form>
        </div>
      </main>

      {showToast && (
        <Toast
          message={toastMessage}
          type={toastType}
          onClose={() => setShowToast(false)}
        />
      )}
    </div>
  );
}

