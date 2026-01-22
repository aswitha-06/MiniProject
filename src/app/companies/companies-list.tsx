'use client';

import { useState, useMemo, useEffect } from 'react';
import type { Company } from '@/lib/types';
import CompanyCard from '@/components/company-card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { useCollection, useFirestore, useMemoFirebase, deleteDocumentNonBlocking, setDocumentNonBlocking } from '@/firebase';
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

export default function CompaniesList() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const { user, role, isLoading: isUserLoading } = useUserRole();
  
  const companiesCollection = useMemoFirebase(() => {
    // Only fetch if user is logged in.
    if (!firestore || !user) return null;
    return collection(firestore, 'companies');
  }, [firestore, user]);

  const { data: allCompanies, isLoading: isDataLoading } = useCollection<Company>(companiesCollection);
  
  const isLoading = isUserLoading || (user && isDataLoading);
  
  // State for filters (student view)
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [roleFilter, setRoleFilter] = useState<string>('all');

  // State for admin dialogs
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [companyToDelete, setCompanyToDelete] = useState<Company | null>(null);

  // Data seeding for admin
  useEffect(() => {
    if (firestore && role === 'admin' && allCompanies && allCompanies.length === 0 && !isLoading) {
      const dummyCompanies: Omit<Company, 'id'>[] = [
        {
          name: 'Google',
          role: 'Software Engineer',
          ctc: 30,
          year: 2023,
          eligibility: 'CGPA > 8.0, No backlogs',
          interviewRounds: '1. Online Assessment, 2. Technical Interview 1, 3. Technical Interview 2, 4. Googliness & Leadership',
          selectedCount: 15,
        },
        {
          name: 'Microsoft',
          role: 'SDE-1',
          ctc: 25,
          year: 2023,
          eligibility: 'CGPA > 7.5, All branches',
          interviewRounds: '1. Online Coding Round, 2. Technical Interview (DSA), 3. System Design Interview, 4. HR Interview',
          selectedCount: 22,
        },
        {
          name: 'Amazon',
          role: 'Software Development Engineer',
          ctc: 28,
          year: 2024,
          eligibility: 'B.Tech in CS/IT/ECE',
          interviewRounds: '1. Online Assessment (Coding + Aptitude), 2. Technical Interview 1 (Data Structures), 3. Technical Interview 2 (Problem Solving), 4. Bar Raiser Round',
          selectedCount: 18,
        },
      ];

      toast({
        title: 'Seeding Data',
        description: 'Adding some dummy company data for the admin view.',
      });

      dummyCompanies.forEach(companyData => {
        if (firestore) {
          const collectionRef = collection(firestore, 'companies');
          const newDocRef = doc(collectionRef);
          const dataWithId = { ...companyData, id: newDocRef.id };
          setDocumentNonBlocking(newDocRef, dataWithId, {});
        }
      });
    }
  }, [firestore, allCompanies, isLoading, toast, role]);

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
  
  // Memoized data for student view
  const years = useMemo(() => {
    if (!allCompanies) return ['all'];
    return ['all', ...Array.from(new Set(allCompanies.map(c => c.year.toString()))).sort((a,b) => b.localeCompare(a))];
  }, [allCompanies]);
  
  const roles = useMemo(() => {
    if (!allCompanies) return ['all'];
    return ['all', ...Array.from(new Set(allCompanies.map(c => c.role)))];
  }, [allCompanies]);

  const filteredCompanies = useMemo(() => {
    if (!allCompanies) return [];
    return allCompanies.filter(company => {
      const yearMatch = yearFilter === 'all' || company.year.toString() === yearFilter;
      const roleMatch = roleFilter === 'all' || company.role === roleFilter;
      return yearMatch && roleMatch;
    });
  }, [allCompanies, yearFilter, roleFilter]);

  if (!user && !isLoading) {
    return (
      <div className="text-center py-16">
          <p className="text-lg text-foreground/70">Please log in to view company information.</p>
      </div>
    );
  }

  // ADMIN VIEW
  if (role === 'admin') {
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

  // STUDENT VIEW
  return (
    <div>
      <Card className="p-4 mb-8">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label htmlFor="year-filter" className="block text-sm font-medium text-foreground/80 mb-1">Filter by Year</label>
            <Select value={yearFilter} onValueChange={setYearFilter} disabled={isLoading || !user}>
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
            <Select value={roleFilter} onValueChange={setRoleFilter} disabled={isLoading || !user}>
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
      
      {isLoading ? (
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
            <CompanyCard key={company.id} company={company} />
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
