export interface Company {
  id: number;
  name: string;
  role: string;
  ctc: string;
  year: number;
  studentsSelected: number;
  placementHistory: string;
}

export interface Placement {
  id: number;
  companyName:string;
  role: string;
  year: number;
  interviewRounds: string;
  selectedCount: number;
}
