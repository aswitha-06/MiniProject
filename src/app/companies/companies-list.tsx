'use client';

import { useState, useMemo } from 'react';
import type { Company } from '@/lib/types';
import CompanyCard from '@/components/company-card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { useCollection, useFirestore, useMemoFirebase, deleteDocumentNonBlocking } from '@/firebase';
import { useUserRole } from '@/firebase/auth/use-user-role';
import { collection, doc } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { PlusCircle, Trash2, Edit } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import CompanyForm from '@/components/admin/company-form';
import { useToast } from '@/hooks/use-toast';
import AlumniCompanyCard from '@/app/alumni/alumni-company-card';
import CompanySummary from '@/components/company-summary';

const DUMMY_COMPANIES: Company[] = [
  {
    id: 'dummy-google',
    name: 'Google',
    role: 'Software Engineer',
    ctc: 30,
    year: 2023,
    eligibility: 'CGPA > 8.0, No backlogs',
    interviewRounds: '1. Online Assessment, 2. Technical Interview 1, 3. Technical Interview 2, 4. Googliness & Leadership',
    selectedCount: 15,
  },
  {
    id: 'dummy-microsoft',
    name: 'Microsoft',
    role: 'SDE-1',
    ctc: 25,
    year: 2023,
    eligibility: 'CGPA > 7.5, All branches',
    interviewRounds: '1. Online Coding Round, 2. Technical Interview (DSA), 3. System Design Interview, 4. HR Interview',
    selectedCount: 22,
  },
  {
    id: 'dummy-amazon',
    name: 'Amazon',
    role: 'Software Development Engineer',
    ctc: 28,
    year: 2024,
    eligibility: 'B.Tech in CS/IT/ECE',
    interviewRounds: '1. Online Assessment (Coding + Aptitude), 2. Technical Interview 1 (Data Structures), 3. Technical Interview 2 (Problem Solving), 4. Bar Raiser Round',
    selectedCount: 18,
  },
];


export default function CompaniesList() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const { user, role, isLoading: isUserLoading } = useUserRole();
  
  // Explicitly check role and email for admin access
  const isAdmin = role === 'admin' && user?.email === 'aswithamasineni25@gmail.com';

  const companiesCollection = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, 'companies');
  }, [firestore, user]);

  const { data: allCompanies, isLoading: isDataLoading } = useCollection<Company>(companiesCollection);
  
  const isLoading = isUserLoading || (user && isDataLoading);
  
  // State for filters
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [roleFilter, setRoleFilter] = useState<string>('all');

  // State for admin dialogs
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [companyToDelete, setCompanyToDelete] = useState<Company | null>(null);

  // Admin handlers
  const handleAdd = () => {
    setSelectedCompany(null);
    setIsFormOpen(true);
  };

  const handleEdit = (company: Company) => {
    setSelectedCompany(company);
    setIsFormOpen(true);
  };

  const handleDeletePrompt = (company: Company) => {
    setCompanyToDelete(company);
    setIsAlertOpen(true);
  };
  
  const handleDelete = () => {
    if (companyToDelete && firestore) {
      const docRef = doc(firestore, 'companies', companyToDelete.id);
      deleteDocumentNonBlocking(docRef);
      toast({ title: 'Success', description: `${companyToDelete.name} has been deleted.` });
    }
    setIsAlertOpen(false);
    setCompanyToDelete(null);
  };
  
  const companiesToDisplay = useMemo(() => {
    // For admins, always show live data from firestore. They manage the real data.
    if (isAdmin) {
        return allCompanies ?? [];
    }

    // For students and logged-out users, show live data if available, otherwise show dummy data.
    if (allCompanies && allCompanies.length > 0) {
        return allCompanies;
    }

    return DUMMY_COMPANIES;
  }, [allCompanies, isAdmin]);

  const years = useMemo(() => {
    return ['all', ...Array.from(new Set(companiesToDisplay.map(c => c.year.toString()))).sort((a,b) => b.localeCompare(a))];
  }, [companiesToDisplay]);
  
  const roles = useMemo(() => {
    return ['all', ...Array.from(new Set(companiesToDisplay.map(c => c.role)))];
  }, [companiesToDisplay]);

  const filteredCompanies = useMemo(() => {
    // Admins see the unfiltered list in the table, so this is for the student/public view.
    if (isAdmin) return [];

    return companiesToDisplay.filter(company => {
      const yearMatch = yearFilter === 'all' || company.year.toString() === yearFilter;
      const roleMatch = roleFilter === 'all' || company.role === roleFilter;
      return yearMatch && roleMatch;
    });
  }, [companiesToDisplay, yearFilter, roleFilter, isAdmin]);

  // ADMIN VIEW
  if (isAdmin) {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold font-headline">Manage Companies</h1>
            <p className="text-muted-foreground">Add, edit, or delete company placement data.</p>
          </div>
          <Button onClick={handleAdd}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Company
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Companies</CardTitle>
            <CardDescription>A list of all companies in the placement archive.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Company Name</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>CTC (LPA)</TableHead>
                    <TableHead>Year</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    [...Array(5)].map((_, i) => (
                      <TableRow key={i}>
                        <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                        <TableCell className="text-right"><Skeleton className="h-8 w-24 ml-auto" /></TableCell>
                      </TableRow>
                    ))
                  ) : allCompanies && allCompanies.length > 0 ? (
                    allCompanies.map((company) => (
                      <TableRow key={company.id}>
                        <TableCell className="font-medium">{company.name}</TableCell>
                        <TableCell>{company.role}</TableCell>
                        <TableCell>{company.ctc}</TableCell>
                        <TableCell>{company.year}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex gap-2 justify-end">
                            <CompanySummary company={company} />
                            <Button variant="outline" size="sm" onClick={() => handleEdit(company)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDeletePrompt(company)}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="h-24 text-center">
                        No companies found. Add a new company to get started.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
        
        <CompanyForm
          isOpen={isFormOpen}
          setIsOpen={setIsFormOpen}
          company={selectedCompany}
        />
        
        <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete the record for <span className="font-bold">{companyToDelete?.name}</span>. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    );
  }

  // STUDENT & LOGGED-OUT VIEW
  return (
    <div>
      <Card className="p-4 mb-8">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label htmlFor="year-filter" className="block text-sm font-medium text-foreground/80 mb-1">Filter by Year</label>
            <Select value={yearFilter} onValueChange={setYearFilter} disabled={isLoading && !!user}>
              <SelectTrigger id="year-filter" className="w-full">
                <SelectValue placeholder="Select Year" />
              </SelectTrigger>
              <SelectContent>
                {years.map(year => (
                  <SelectItem key={year} value={year}>{year === 'all' ? 'All Years' : year}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex-1">
            <label htmlFor="role-filter" className="block text-sm font-medium text-foreground/80 mb-1">Filter by Role</label>
            <Select value={roleFilter} onValueChange={setRoleFilter} disabled={isLoading && !!user}>
              <SelectTrigger id="role-filter" className="w-full">
                <SelectValue placeholder="Select Role" />
              </SelectTrigger>
              <SelectContent>
                {roles.map(role => (
                  <SelectItem key={role} value={role}>{role === 'all' ? 'All Roles' : role}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>
      
      {isLoading && !!user ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="p-6 space-y-4">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <div className="space-y-2 pt-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            </Card>
          ))}
        </div>
      ) : filteredCompanies.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCompanies.map((company) => (
            role === 'alumni' 
              ? <AlumniCompanyCard key={company.id} company={company} />
              : <CompanyCard key={company.id} company={company} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
            <p className="text-lg text-foreground/70">No companies match the selected filters.</p>
        </div>
      )}
    </div>
  );
}
