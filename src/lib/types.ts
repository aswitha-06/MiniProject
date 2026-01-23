import { Timestamp } from "firebase/firestore";

export interface Company {
  id: string;
  name: string;
  role: string;
  ctc: number;
  year: number;
  eligibility: string;
  interviewRounds: string;
  selectedCount: number;
}

export interface UserProfile {
    id: string;
    name: string;
    email: string;
    role: 'student' | 'admin' | 'alumni';
    rollNumber?: string;
    branch?: string;
    year?: string;
}

export interface AlumniContribution {
  id: string;
  companyId: string;
  companyName: string;
  alumniUserId: string;
  alumniName: string;
  description: string;
  suggestion: string;
  resumeUrl?: string;
  referenceLinks?: string[];
  createdAt: Timestamp;
}
