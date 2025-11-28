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
import { NewPCOnboardingTicket } from "@/types";

const schema = z
  .object({
    companyName: z.string().min(1, "Company name is required"),
    existingUserName: z.string().min(1, "Existing user name is required"),
    existingUserEmail: z.string().email("Invalid email address"),
    newDeviceName: z.string().min(1, "New device name is required"),
    deviceType: z.enum(["Laptop", "Desktop", "Other"]),
    deviceTypeOther: z.string().optional(),
    newPcChecklistFile: z.any().refine((file) => file && file.length > 0, {
      message: "Please upload a PDF file",
    }),
    newPcChecklistConfirmed: z.boolean().refine((val) => val === true, {
      message: "You must confirm that the checklist has been fully and accurately completed.",
    }),
    oldDeviceName: z.string().min(1, "Old device name is required"),
    deviceOffboardingChecklistFile: z.any().refine((file) => file && file.length > 0, {
      message: "Please upload a PDF file",
    }),
    deviceOffboardingChecklistConfirmed: z.boolean().refine((val) => val === true, {
      message: "You must confirm that the checklist has been fully and accurately completed.",
    }),
    priority: z.enum(["Standard", "High"]),
    notes: z.string().optional(),
    ateraTicketLink: z.string().url("Please enter a valid URL").optional().or(z.literal("")),
  })
  .refine(
    (data) => {
      if (data.deviceType === "Other") {
        return data.deviceTypeOther && data.deviceTypeOther.length > 0;
      }
      return true;
    },
    {
      message: "Please specify the device type",
      path: ["deviceTypeOther"],
    }
  );

type FormData = z.infer<typeof schema>;

export default function NewPCOnboardingPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "error">("success");
  const [newPcChecklistFile, setNewPcChecklistFile] = useState<File | null>(null);
  const [deviceOffboardingChecklistFile, setDeviceOffboardingChecklistFile] = useState<File | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      priority: "Standard",
      deviceType: "Laptop",
    },
  });

  const deviceType = watch("deviceType");

  const steps = ["Process Type", "Details", "Checklists", "Review"];

  const onSubmit = (data: FormData) => {
    try {
      const ticket: NewPCOnboardingTicket = {
        id: generateId(),
        processType: "NEW_PC",
        createdAt: new Date().toISOString(),
        companyName: data.companyName,
        existingUserName: data.existingUserName,
        existingUserEmail: data.existingUserEmail,
        newDeviceName: data.newDeviceName,
        deviceType: data.deviceType,
        deviceTypeOther: data.deviceTypeOther,
        newPcChecklist: {
          checklistType: "New PC Onboarding",
          checklistFileName: newPcChecklistFile?.name,
          confirmed: data.newPcChecklistConfirmed,
        },
        oldDeviceName: data.oldDeviceName,
        deviceOffboardingChecklist: {
          checklistType: "Device Offboarding",
          checklistFileName: deviceOffboardingChecklistFile?.name,
          confirmed: data.deviceOffboardingChecklistConfirmed,
        },
        priority: data.priority,
        notes: data.notes,
        ateraTicketLink: data.ateraTicketLink || undefined,
        status: "completed",
      };

      saveTicket(ticket);

      setToastMessage("New PC onboarding created successfully.");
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
            New PC Onboarding (Existing User)
          </h2>

          <StepIndicator steps={steps} currentStep={currentStep} />

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* SECTION A: New PC Setup */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Section A: New PC Setup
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
                    Existing User Name *
                  </label>
                  <input
                    type="text"
                    {...register("existingUserName")}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {errors.existingUserName && (
                    <p className="mt-1 text-sm text-red-600">{errors.existingUserName.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Existing User Email *
                  </label>
                  <input
                    type="email"
                    {...register("existingUserEmail")}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {errors.existingUserEmail && (
                    <p className="mt-1 text-sm text-red-600">{errors.existingUserEmail.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    New Device Name / Hostname *
                  </label>
                  <input
                    type="text"
                    {...register("newDeviceName")}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {errors.newDeviceName && (
                    <p className="mt-1 text-sm text-red-600">{errors.newDeviceName.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Device Type *
                  </label>
                  <select
                    {...register("deviceType")}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Laptop">Laptop</option>
                    <option value="Desktop">Desktop</option>
                    <option value="Other">Other</option>
                  </select>
                  {deviceType === "Other" && (
                    <div className="mt-2">
                      <input
                        type="text"
                        {...register("deviceTypeOther")}
                        placeholder="Please specify"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4">
                <ChecklistBlock
                  checklistType="New PC Onboarding"
                  huduLink="https://hudu.example.com/checklist/new-pc"
                  register={register}
                  errors={errors}
                  watch={watch}
                  onFileChange={setNewPcChecklistFile}
                  fieldPrefix="newPc"
                />
              </div>
            </div>

            {/* SECTION B: Offboarding the Old Device */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Section B: Offboarding the Old Device
              </h3>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Old Device Name / Hostname *
                </label>
                <input
                  type="text"
                  {...register("oldDeviceName")}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errors.oldDeviceName && (
                  <p className="mt-1 text-sm text-red-600">{errors.oldDeviceName.message}</p>
                )}
              </div>

              <ChecklistBlock
                checklistType="Device Offboarding"
                huduLink="https://hudu.example.com/checklist/device-offboarding"
                register={register}
                errors={errors}
                watch={watch}
                onFileChange={setDeviceOffboardingChecklistFile}
                fieldPrefix="deviceOffboarding"
              />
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
                    placeholder="e.g., Install practice management software X"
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

