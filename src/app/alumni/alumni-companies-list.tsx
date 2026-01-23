'use client';

import { useMemo } from 'react';
import type { Company } from '@/lib/types';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';
import AlumniCompanyCard from './alumni-company-card';

export default function AlumniCompaniesList() {
  const firestore = useFirestore();

  const companiesCollection = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'companies');
  }, [firestore]);

  const { data: allCompanies, isLoading } = useCollection<Company>(companiesCollection);
  
  const sortedCompanies = useMemo(() => {
    if (!allCompanies) return [];
    return [...allCompanies].sort((a, b) => a.name.localeCompare(b.name));
  }, [allCompanies]);


  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <Card key={i} className="p-6 space-y-4">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <div className="space-y-2 pt-4">
              <Skeleton className="h-8 w-full" />
            </div>
          </Card>
        ))}
      </div>
    );
  }
  
  return (
    <div>
      {sortedCompanies.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedCompanies.map((company) => (
            <AlumniCompanyCard key={company.id} company={company} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
            <p className="text-lg text-foreground/70">No companies found in the database.</p>
        </div>
      )}
    </div>
  );
}
