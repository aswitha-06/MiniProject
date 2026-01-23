'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Sparkles, Loader2, BrainCircuit, BarChart, Key, Users, FileText, Link as LinkIcon } from 'lucide-react';
import { summarizeCompanyPlacementHistory, SummarizeCompanyPlacementHistoryOutput } from '@/ai/flows/summarize-company-placement-history';
import { useToast } from '@/hooks/use-toast';
import type { Company, AlumniContribution } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { formatDistanceToNow } from 'date-fns';
import Link from 'next/link';

interface CompanySummaryProps {
  company: Company;
}

function AlumniInsights({ companyId }: { companyId: string }) {
  const firestore = useFirestore();
  const contributionsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'alumniContributions'), where('companyId', '==', companyId));
  }, [firestore, companyId]);

  const { data: contributions, isLoading } = useCollection<AlumniContribution>(contributionsQuery);
  
  const sortedContributions = useMemo(() => {
    if (!contributions) return [];
    return [...contributions].sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis());
  }, [contributions]);

  if (isLoading) {
    return <div className="flex justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }
  
  if (!sortedContributions || sortedContributions.length === 0) {
    return <p className="text-center text-sm text-muted-foreground">No alumni insights available for this company yet.</p>;
  }

  return (
    <div className="space-y-4">
      {sortedContributions.map(item => (
        <Card key={item.id} className="bg-secondary/50">
          <CardHeader className="pb-2">
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-base">{item.alumniName}</CardTitle>
                <p className="text-xs text-muted-foreground">
                  Shared {formatDistanceToNow(item.createdAt.toDate(), { addSuffix: true })}
                </p>
              </div>
              {item.resumeUrl && (
                <Button variant="ghost" size="sm" asChild>
                  <Link href={item.resumeUrl} target="_blank" rel="noopener noreferrer">
                    <FileText className="mr-2" />
                    View Resume
                  </Link>
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                  <h4 className="font-semibold text-sm">Interview Experience</h4>
                  <p className="text-sm text-foreground/80 mt-1 whitespace-pre-wrap">{item.description}</p>
              </div>
              <div>
                  <h4 className="font-semibold text-sm">Suggestions</h4>
                  <p className="text-sm text-foreground/80 mt-1 whitespace-pre-wrap">{item.suggestion}</p>
              </div>
              {item.referenceLinks && item.referenceLinks.length > 0 && (
                <div>
                  <h4 className="font-semibold text-sm">Reference Links</h4>
                  <ul className="mt-1 space-y-1">
                    {item.referenceLinks.map((link, index) => (
                      <li key={index}>
                        <Link href={link} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline flex items-center gap-1.5">
                           <LinkIcon className="h-3 w-3" />
                           {link}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}


export default function CompanySummary({ company }: CompanySummaryProps) {
  const [summary, setSummary] = useState<SummarizeCompanyPlacementHistoryOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();

  const handleGenerateSummary = async () => {
    if (summary) {
      setIsOpen(true);
      return;
    }

    setIsLoading(true);
    setIsOpen(true);
    try {
      const result = await summarizeCompanyPlacementHistory({
        companyName: company.name,
        placementHistory: company.interviewRounds,
      });
      setSummary(result);
    } catch (error) {
      console.error('Error generating summary:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to generate placement summary. Please try again.',
      });
      setIsOpen(false); // Close dialog on error
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" onClick={handleGenerateSummary} disabled={isLoading}>
          <Sparkles className="mr-2 h-4 w-4" />
          AI Summary
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl font-headline">
             <BrainCircuit className="text-primary"/>
            Placement Insights for {company.name}
          </DialogTitle>
          <DialogDescription>
            AI-generated summary and real-world insights from alumni.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 max-h-[70vh] overflow-y-auto pr-2">
            <Accordion type="single" collapsible defaultValue="item-1" className="w-full">
              <AccordionItem value="item-1">
                <AccordionTrigger className="text-lg font-semibold"><Sparkles className="mr-2 text-primary" />AI Summary</AccordionTrigger>
                <AccordionContent>
                  {isLoading ? (
                    <div className="flex flex-col items-center justify-center space-y-4 h-64">
                      <Loader2 className="h-12 w-12 animate-spin text-primary" />
                      <p className="text-lg text-foreground/80">Analyzing placement data...</p>
                    </div>
                  ) : summary ? (
                    <div className="space-y-6 pt-4">
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2 text-base"><BarChart className="text-primary"/>Summary</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-foreground/90 font-code text-sm">{summary.summary}</p>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2 text-base"><Key className="text-primary"/>Key Skills</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-foreground/90 font-code text-sm">{summary.keySkills}</p>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2 text-base"><BrainCircuit className="text-primary"/>Interview Patterns</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-foreground/90 font-code text-sm">{summary.interviewPatterns}</p>
                        </CardContent>
                      </Card>
                    </div>
                  ) : (
                     <div className="text-center py-8">
                      <p className="text-muted-foreground">Click "Generate Summary" to see AI insights.</p>
                     </div>
                  )}
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-2">
                <AccordionTrigger className="text-lg font-semibold"><Users className="mr-2 text-primary" />Alumni Insights</AccordionTrigger>
                <AccordionContent className="pt-4">
                  <AlumniInsights companyId={company.id} />
                </AccordionContent>
              </AccordionItem>
            </Accordion>
        </div>
      </DialogContent>
    </Dialog>
  );
}
