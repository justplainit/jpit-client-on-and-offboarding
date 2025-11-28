export type ProcessType = "NEW_USER" | "NEW_PC" | "USER_OFFBOARDING";

export type ChecklistType = "New User Onboarding" | "New PC Onboarding" | "Device Offboarding" | "User Offboarding";

export interface ChecklistInfo {
  checklistType: ChecklistType;
  checklistFileName?: string;
  confirmed: boolean;
}

export interface ProcessTicketBase {
  id: string;
  processType: ProcessType;
  createdAt: string;
  priority: "Standard" | "High";
  notes?: string;
  companyName: string;
  status?: "pending" | "completed";
  ateraTicketLink?: string;
}

export interface NewUserOnboardingTicket extends ProcessTicketBase {
  processType: "NEW_USER";
  fullName: string;
  jobTitle: string;
  startDate: string;
  mobileNumber: string;
  employeeType: "Full-time" | "Contractor";
  licenses: string[];
  replacingExistingUser: boolean;
  oldUserName?: string;
  oldUserEmail?: string;
  onboardingChecklist: ChecklistInfo;
}

export interface NewPCOnboardingTicket extends ProcessTicketBase {
  processType: "NEW_PC";
  existingUserName: string;
  existingUserEmail: string;
  newDeviceName: string;
  deviceType: "Laptop" | "Desktop" | "Other";
  deviceTypeOther?: string;
  newPcChecklist: ChecklistInfo;
  oldDeviceName: string;
  deviceOffboardingChecklist: ChecklistInfo;
}

export interface UserOffboardingTicket extends ProcessTicketBase {
  processType: "USER_OFFBOARDING";
  fullName: string;
  email: string;
  lastWorkingDay: string;
  reason: "Resigned" | "Dismissed" | "Contract ended" | "Other";
  reasonDetail?: string;
  offboardingChecklist: ChecklistInfo;
}

export type ProcessTicket = NewUserOnboardingTicket | NewPCOnboardingTicket | UserOffboardingTicket;

