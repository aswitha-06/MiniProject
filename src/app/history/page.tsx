'use client';

import { useMemo } from "react";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useCollection, useFirestore, useMemoFirebase, useUser } from "@/firebase";
import { collection } from "firebase/firestore";
import type { Company } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";

export default function HistoryPage() {
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();

  const companiesCollection = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, 'companies');
  }, [firestore, user]);

  const { data: placements, isLoading: isDataLoading } = useCollection<Company>(companiesCollection);

  const isLoading = isUserLoading || (user && isDataLoading);

  const sortedHistory = useMemo(() => {
    if (!placements) return [];
    return [...placements].sort((a, b) => b.year - a.year);
  }, [placements]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold font-headline text-primary">Placement History</h1>
          <p className="mt-2 text-lg text-foreground/80">
            A detailed record of past placement drives.
          </p>
        </div>
        <Card className="border rounded-lg">
          <Table>
            <TableCaption>A list of recent company placements.</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead className="font-semibold">Company Name</TableHead>
                <TableHead className="font-semibold">Role</TableHead>
                <TableHead className="text-center font-semibold">Year</TableHead>
                <TableHead className="font-semibold">Interview Rounds</TableHead>
                <TableHead className="text-right font-semibold">Selected Count</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                [...Array(5)].map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell className="text-center"><Skeleton className="h-5 w-16 mx-auto" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                    <TableCell className="text-right"><Skeleton className="h-5 w-12 ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : !user ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center h-24">Please log in to view placement history.</TableCell>
                </TableRow>
              ) : sortedHistory.length > 0 ? (
                sortedHistory.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell>{item.role}</TableCell>
                    <TableCell className="text-center">{item.year}</TableCell>
                    <TableCell>{item.interviewRounds}</TableCell>
                    <TableCell className="text-right">{item.selectedCount}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center h-24">No placement history found.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Card>
      </div>
    </div>
  );
}
