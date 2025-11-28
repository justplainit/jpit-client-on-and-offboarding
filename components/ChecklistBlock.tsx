"use client";

import { ChecklistType } from "@/types";
import { UseFormRegister, FieldErrors, UseFormWatch } from "react-hook-form";

interface ChecklistBlockProps {
  checklistType: ChecklistType;
  huduLink?: string;
  register: UseFormRegister<any>;
  errors: FieldErrors<any>;
  watch: UseFormWatch<any>;
  onFileChange: (file: File | null) => void;
  fieldPrefix?: string; // For forms with multiple checklists
}

export default function ChecklistBlock({
  checklistType,
  huduLink,
  register,
  errors,
  watch,
  onFileChange,
  fieldPrefix = "",
}: ChecklistBlockProps) {
  const fileFieldName = fieldPrefix ? `${fieldPrefix}ChecklistFile` : "checklistFile";
  const confirmedFieldName = fieldPrefix ? `${fieldPrefix}ChecklistConfirmed` : "checklistConfirmed";
  
  const fileValue = watch(fileFieldName);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    onFileChange(file);
  };

  return (
    <div className="bg-gray-50 p-6 rounded-lg border border-gray-200 mb-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Checklist</h3>
      
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Checklist Type
        </label>
        <div className="text-sm text-gray-600 bg-white px-3 py-2 rounded border border-gray-300">
          {checklistType}
        </div>
      </div>

      <div className="mb-4">
        <p className="text-sm text-gray-700 mb-3">
          Open the client's checklist in Hudu, complete it, export to PDF, and upload the completed PDF here.
        </p>
        {huduLink && (
          <a
            href={huduLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors text-sm font-medium"
          >
            Open checklist in Hudu
          </a>
        )}
      </div>

      <div className="mb-4">
        <label htmlFor={fileFieldName} className="block text-sm font-medium text-gray-700 mb-2">
          Upload completed checklist (PDF)
        </label>
        <input
          type="file"
          id={fileFieldName}
          accept=".pdf"
          {...register(fileFieldName, {
            validate: (file) => {
              if (!file || file.length === 0) return "Please upload a PDF file";
              const uploadedFile = file[0];
              if (uploadedFile.type !== "application/pdf") {
                return "Only PDF files are allowed";
              }
              return true;
            },
          })}
          onChange={handleFileChange}
          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
        />
        {errors[fileFieldName] && (
          <p className="mt-1 text-sm text-red-600">
            {errors[fileFieldName]?.message as string}
          </p>
        )}
        {fileValue && fileValue[0] && (
          <p className="mt-2 text-sm text-gray-600">
            Selected: {fileValue[0].name}
          </p>
        )}
      </div>

      <div>
        <label className="flex items-start">
          <input
            type="checkbox"
            {...register(confirmedFieldName, {
              required: "You must confirm that the checklist has been fully and accurately completed.",
            })}
            className="mt-1 mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <span className="text-sm text-gray-700">
            I confirm that the checklist has been fully and accurately completed.
          </span>
        </label>
        {errors[confirmedFieldName] && (
          <p className="mt-1 text-sm text-red-600">
            {errors[confirmedFieldName]?.message as string}
          </p>
        )}
      </div>
    </div>
  );
}

