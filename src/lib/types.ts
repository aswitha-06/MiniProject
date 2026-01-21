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

export interface Placement {
  id: string;
  companyName: string;
  role: string;
  year: number;
  interviewRounds: string;
  selectedCount: number;
}

export interface UserProfile {
    id: string;
    name: string;
    email: string;
    role: 'student' | 'admin';
    rollNumber?: string;
    branch?: string;
    year?: string;
    adminId?: string;
}
