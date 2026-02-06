'use client';

import { useMemo } from 'react';
import type { Company } from '@/lib/types';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { useUserRole } from '@/firebase/auth/use-user-role';
import { collection } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AlumniCompanyCard from './alumni-company-card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function AlumniCompaniesList() {
  const firestore = useFirestore();
  const { user, isUserLoading, role } = useUserRole();

  const companiesCollection = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, 'companies');
  }, [firestore, user]);

  const { data: allCompanies, isLoading: isDataLoading } = useCollection<Company>(companiesCollection);
  
  const isLoading = isUserLoading || (user && isDataLoading);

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
  
  if (!user) {
    return (
      <Card className="text-center py-16">
          <h3 className="text-xl font-semibold">Please Log In</h3>
          <p className="mt-2 text-lg text-foreground/70">You need to be logged in to view companies and contribute.</p>
          <Button asChild className="mt-4">
              <Link href="/login">Go to Login</Link>
          </Button>
      </Card>
    )
  }

  if (role && role !== 'alumni') {
    return (
      <Card className="text-center py-16">
        <CardHeader>
            <CardTitle>Permission Denied</CardTitle>
        </CardHeader>
        <CardContent>
            <p className="text-lg text-foreground/70">Only users with the 'alumni' role can access this portal.</p>
            <p className="mt-2 text-muted-foreground">If you are an alumnus, please ensure you have signed up with an alumni account.</p>
        </CardContent>
      </Card>
    )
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
