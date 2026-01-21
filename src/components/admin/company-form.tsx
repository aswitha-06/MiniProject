'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { Company } from '@/lib/types';
import { useFirestore, addDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

const formSchema = z.object({
  name: z.string().min(2, 'Company name is required'),
  role: z.string().min(2, 'Role is required'),
  ctc: z.coerce.number().min(0, 'CTC must be a positive number'),
  year: z.coerce.number().min(2000).max(2100),
  eligibility: z.string().min(2, 'Eligibility is required'),
  interviewRounds: z.string().min(10, 'Please describe interview rounds'),
  selectedCount: z.coerce.number().int().min(0, 'Must be a positive number'),
});

type CompanyFormValues = z.infer<typeof formSchema>;

interface CompanyFormProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  company: Company | null;
}

export default function CompanyForm({ isOpen, setIsOpen, company }: CompanyFormProps) {
  const firestore = useFirestore();
  const { toast } = useToast();

  const form = useForm<CompanyFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      role: '',
      ctc: 0,
      year: new Date().getFullYear(),
      eligibility: '',
      interviewRounds: '',
      selectedCount: 0,
    },
  });

  useEffect(() => {
    if (company) {
      form.reset(company);
    } else {
      form.reset({
        name: '',
        role: '',
        ctc: 0,
        year: new Date().getFullYear(),
        eligibility: '',
        interviewRounds: '',
        selectedCount: 0,
      });
    }
  }, [company, form]);

  const onSubmit = async (data: CompanyFormValues) => {
    if (!firestore) return;

    try {
      if (company) {
        // Update existing company
        const docRef = doc(firestore, 'companies', company.id);
        updateDocumentNonBlocking(docRef, data);
        toast({ title: 'Success', description: 'Company details updated.' });
      } else {
        // Add new company
        const collectionRef = collection(firestore, 'companies');
        await addDocumentNonBlocking(collectionRef, data);
        toast({ title: 'Success', description: 'New company added.' });
      }
      setIsOpen(false);
    } catch (error) {
      console.error("Error saving company:", error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to save company details.',
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{company ? 'Edit Company' : 'Add New Company'}</DialogTitle>
          <DialogDescription>
            Fill in the details below. Click save when you're done.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Company Name</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Role</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="ctc"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>CTC (in LPA)</FormLabel>
                    <FormControl><Input type="number" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="year"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Year</FormLabel>
                    <FormControl><Input type="number" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="selectedCount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Students Selected</FormLabel>
                    <FormControl><Input type="number" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="eligibility"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Eligibility</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
             <FormField
                control={form.control}
                name="interviewRounds"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Interview Rounds Description</FormLabel>
                    <FormControl><Textarea rows={4} {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
