'use client';

import { useState, useEffect } from 'react';
import type { Company } from '@/lib/types';
import { useCollection, useFirestore, useMemoFirebase, deleteDocumentNonBlocking, setDocumentNonBlocking } from '@/firebase';
import { useUserRole } from '@/firebase/auth/use-user-role';
import { collection, doc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { MoreHorizontal, PlusCircle, Trash2, Edit } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import { Skeleton } from '@/components/ui/skeleton';

export default function AdminPage() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const { role } = useUserRole();

  const companiesCollectionRef = useMemoFirebase(() => firestore ? collection(firestore, 'companies') : null, [firestore]);
  const { data: companies, isLoading } = useCollection<Company>(companiesCollectionRef);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [companyToDelete, setCompanyToDelete] = useState<Company | null>(null);
  
  useEffect(() => {
    // Only seed data if the role is confirmed as admin and the collection is empty.
    if (firestore && role === 'admin' && companies && companies.length === 0 && !isLoading) {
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
        description: 'Adding some dummy company data to get you started.',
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
  }, [firestore, companies, isLoading, toast, role]);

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

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-headline">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage company placement data.</p>
        </div>
        <Button onClick={handleAdd}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Company
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Companies</CardTitle>
          <CardDescription>A list of all companies in the placement archive. Add, edit, or delete records as needed.</CardDescription>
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
                      <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                    </TableRow>
                  ))
                ) : companies && companies.length > 0 ? (
                  companies.map((company) => (
                    <TableRow key={company.id}>
                      <TableCell className="font-medium">{company.name}</TableCell>
                      <TableCell>{company.role}</TableCell>
                      <TableCell>{company.ctc}</TableCell>
                      <TableCell>{company.year}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <span className="sr-only">Open menu</span>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEdit(company)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-destructive focus:text-destructive"
                              onClick={() => handleDeletePrompt(company)}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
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
