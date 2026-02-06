'use client';

import { useState } from 'react';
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
import { Textarea } from '@/components/ui/textarea';
import type { Company } from '@/lib/types';
import { useFirestore, setDocumentNonBlocking } from '@/firebase';
import { useUserRole } from '@/firebase/auth/use-user-role';
import { collection, serverTimestamp, doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';

const formSchema = z.object({
  description: z.string().min(10, 'Please provide a more detailed description.'),
  suggestion: z.string().min(10, 'Please provide a more detailed suggestion.'),
  referenceLinks: z.string().optional(),
});

type ContributionFormValues = z.infer<typeof formSchema>;

interface AlumniContributionFormProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  company: Company;
}

export default function AlumniContributionForm({ isOpen, setIsOpen, company }: AlumniContributionFormProps) {
  const firestore = useFirestore();
  const { user, userProfile } = useUserRole();
  const { toast } = useToast();
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<ContributionFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { description: '', suggestion: '', referenceLinks: '' },
  });

  const onSubmit = (data: ContributionFormValues) => {
    if (!user || !userProfile || !firestore) {
        toast({
            variant: 'destructive',
            title: 'Authentication Error',
            description: 'You must be logged in to submit insights.',
        });
        return;
    }

    if (userProfile.role !== 'alumni') {
        toast({
            variant: 'destructive',
            title: 'Permission Denied',
            description: 'Only accounts with the "alumni" role can make contributions.',
        });
        return;
    }
    
    setIsSubmitting(true);

    const contributionsRef = collection(firestore, 'alumniContributions');
    const newDocRef = doc(contributionsRef);
    const contributionData = {
        id: newDocRef.id,
        companyId: company.id,
        companyName: company.name,
        alumniUserId: user.uid,
        alumniName: userProfile.name,
        description: data.description,
        suggestion: data.suggestion,
        referenceLinks: data.referenceLinks?.split('\n').filter(link => link.trim() !== '') || [],
        createdAt: serverTimestamp(),
    };

    // Use non-blocking write. Errors will be caught and emitted globally.
    setDocumentNonBlocking(newDocRef, contributionData, {});
    
    // Optimistically show success and close form
    toast({
        title: 'Submission Queued!',
        description: `Thank you! Your insights on ${company.name} will be saved in the background.`,
    });

    form.reset();
    setIsOpen(false);
    setIsSubmitting(false);
  };
  
  if (!user) {
    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent>
                 <DialogHeader>
                    <DialogTitle>Please Log In</DialogTitle>
                    <DialogDescription>
                        You need to be logged in to contribute your insights. Please log in as a student or alumni.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button asChild>
                        <Link href="/login">Go to Login</Link>
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Share Your Insights for {company.name}</DialogTitle>
          <DialogDescription>
            Help current students by sharing your interview experience and suggestions.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Interview Experience</FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={5} placeholder="Describe the interview process, rounds, types of questions, etc." />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="suggestion"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Suggestions for Students</FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={5} placeholder="What should students focus on? Any tips or resources?" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="referenceLinks"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reference Links (Optional)</FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={3} placeholder="Add one link per line (e.g., preparation articles, helpful videos)." />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsOpen(false)} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Submit Insights
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
