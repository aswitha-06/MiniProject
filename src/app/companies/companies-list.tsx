'use client';

import { useState, useMemo } from 'react';
import type { Company } from '@/lib/types';
import CompanyCard from '@/components/company-card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card } from '@/components/ui/card';
import { useCollection, useFirestore, useMemoFirebase, useUser } from '@/firebase';
import { collection } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';

export default function CompaniesList() {
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  
  const companiesCollection = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, 'companies');
  }, [firestore, user]);

  const { data: allCompanies, isLoading: isDataLoading } = useCollection<Company>(companiesCollection);
  
  const isLoading = isUserLoading || (user && isDataLoading);
  
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [roleFilter, setRoleFilter] = useState<string>('all');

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
      ) : !user ? (
        <div className="text-center py-16">
            <p className="text-lg text-foreground/70">Please log in to view company information.</p>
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
