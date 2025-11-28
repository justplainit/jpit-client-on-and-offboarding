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
import { NewUserOnboardingTicket } from "@/types";

const licenseOptions = [
  "Microsoft 365 Business Basic",
  "Microsoft 365 Business Standard",
  "Microsoft 365 Business Premium",
  "Office 365 E1",
  "Office 365 E3",
  "Office 365 E5",
];

const schema = z
  .object({
    companyName: z.string().min(1, "Company name is required"),
    fullName: z.string().min(1, "Full name is required"),
    jobTitle: z.string().min(1, "Job title is required"),
    startDate: z.string().min(1, "Start date is required"),
    mobileNumber: z.string().min(1, "Mobile number is required"),
    employeeType: z.enum(["Full-time", "Contractor"], {
      message: "Employee type is required",
    }),
    licenses: z.array(z.string()).min(1, "At least one license must be selected"),
    replacingExistingUser: z.enum(["Yes", "No"]),
    oldUserName: z.string().optional(),
    oldUserEmail: z.string().email("Invalid email").optional().or(z.literal("")),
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
      if (data.replacingExistingUser === "Yes") {
        return data.oldUserName && data.oldUserName.length > 0;
      }
      return true;
    },
    {
      message: "Old user name is required when replacing an existing user",
      path: ["oldUserName"],
    }
  );

type FormData = z.infer<typeof schema>;

export default function NewUserOnboardingPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "error">("success");
  const [checklistFile, setChecklistFile] = useState<File | null>(null);
  const [offboardingCreated, setOffboardingCreated] = useState(false);
  const [oldUserName, setOldUserName] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      replacingExistingUser: "No",
      priority: "Standard",
      licenses: [],
    },
  });

  const replacingUser = watch("replacingExistingUser");

  const steps = ["Process Type", "Details", "Checklists", "Review"];

  const onSubmit = (data: FormData) => {
    try {
      const ticket: NewUserOnboardingTicket = {
        id: generateId(),
        processType: "NEW_USER",
        createdAt: new Date().toISOString(),
        companyName: data.companyName,
        fullName: data.fullName,
        jobTitle: data.jobTitle,
        startDate: data.startDate,
        mobileNumber: data.mobileNumber,
        employeeType: data.employeeType,
        licenses: data.licenses,
        replacingExistingUser: data.replacingExistingUser === "Yes",
        oldUserName: data.oldUserName,
        oldUserEmail: data.oldUserEmail || undefined,
        onboardingChecklist: {
          checklistType: "New User Onboarding",
          checklistFileName: checklistFile?.name,
          confirmed: data.checklistConfirmed,
        },
        priority: data.priority,
        notes: data.notes,
        ateraTicketLink: data.ateraTicketLink || undefined,
        status: "completed",
      };

      saveTicket(ticket);

      // Auto-create offboarding ticket if replacing user (as a pending to-do)
      if (data.replacingExistingUser === "Yes" && data.oldUserName) {
        const offboardingTicket = {
          id: generateId(),
          processType: "USER_OFFBOARDING" as const,
          createdAt: new Date().toISOString(),
          companyName: data.companyName,
          fullName: data.oldUserName,
          email: data.oldUserEmail || "",
          lastWorkingDay: data.startDate,
          reason: "Other" as const,
          reasonDetail: "Replacement",
          offboardingChecklist: {
            checklistType: "User Offboarding" as const,
            confirmed: false,
          },
          priority: data.priority,
          notes: `Auto-created for replacement by ${data.fullName}`,
          ateraTicketLink: data.ateraTicketLink || undefined,
          status: "pending" as const,
        };
        saveTicket(offboardingTicket);
        setOffboardingCreated(true);
        setOldUserName(data.oldUserName);
      }

      setToastMessage(
        offboardingCreated
          ? `New user onboarding created successfully. A user offboarding ticket has also been created for ${data.oldUserName}.`
          : "New user onboarding created successfully."
      );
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
            New User Onboarding
          </h2>

          <StepIndicator steps={steps} currentStep={currentStep} />

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* SECTION A: New User Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Section A: New User Information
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
                    Full Name *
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
                    Job Title / Role *
                  </label>
                  <input
                    type="text"
                    {...register("jobTitle")}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {errors.jobTitle && (
                    <p className="mt-1 text-sm text-red-600">{errors.jobTitle.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    {...register("startDate")}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {errors.startDate && (
                    <p className="mt-1 text-sm text-red-600">{errors.startDate.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    {...register("mobileNumber")}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {errors.mobileNumber && (
                    <p className="mt-1 text-sm text-red-600">{errors.mobileNumber.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Employee Type *
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        value="Full-time"
                        {...register("employeeType")}
                        className="mr-2"
                      />
                      <span className="text-sm text-gray-700">Full-time</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        value="Contractor"
                        {...register("employeeType")}
                        className="mr-2"
                      />
                      <span className="text-sm text-gray-700">Contractor</span>
                    </label>
                  </div>
                  {errors.employeeType && (
                    <p className="mt-1 text-sm text-red-600">{errors.employeeType.message}</p>
                  )}
                </div>
              </div>
            </div>

            {/* SECTION B: Microsoft 365 Licensing */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Section B: Microsoft 365 Licensing
              </h3>
              <div className="space-y-2">
                {licenseOptions.map((license) => (
                  <label key={license} className="flex items-center">
                    <input
                      type="checkbox"
                      value={license}
                      {...register("licenses")}
                      className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <span className="text-sm text-gray-700">{license}</span>
                  </label>
                ))}
                {errors.licenses && (
                  <p className="mt-1 text-sm text-red-600">{errors.licenses.message}</p>
                )}
              </div>
            </div>

            {/* SECTION C: Device / Computer Setup */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Section C: Device / Computer Setup
              </h3>
              <ChecklistBlock
                checklistType="New User Onboarding"
                huduLink="https://hudu.example.com/checklist/new-user"
                register={register}
                errors={errors}
                watch={watch}
                onFileChange={setChecklistFile}
              />
            </div>

            {/* SECTION D: Replacing an Existing User */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Section D: Replacing an Existing User
              </h3>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Is this user replacing an existing user? *
                </label>
                <div className="space-y-2">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      value="Yes"
                      {...register("replacingExistingUser")}
                      className="mr-2"
                    />
                    <span className="text-sm text-gray-700">Yes</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      value="No"
                      {...register("replacingExistingUser")}
                      className="mr-2"
                    />
                    <span className="text-sm text-gray-700">No</span>
                  </label>
                </div>
              </div>

              {replacingUser === "Yes" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Old user's full name *
                    </label>
                    <input
                      type="text"
                      {...register("oldUserName")}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    {errors.oldUserName && (
                      <p className="mt-1 text-sm text-red-600">{errors.oldUserName.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Old user's email
                    </label>
                    <input
                      type="email"
                      {...register("oldUserEmail")}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    {errors.oldUserEmail && (
                      <p className="mt-1 text-sm text-red-600">{errors.oldUserEmail.message}</p>
                    )}
                  </div>
                </div>
              )}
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

