'use client';

import { useState, useMemo } from 'react';
import type { Company } from '@/lib/types';
import CompanyCard from '@/components/company-card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card } from '@/components/ui/card';

interface CompaniesListProps {
  allCompanies: Company[];
}

export default function CompaniesList({ allCompanies }: CompaniesListProps) {
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [roleFilter, setRoleFilter] = useState<string>('all');

  const years = useMemo(() => ['all', ...Array.from(new Set(allCompanies.map(c => c.year.toString()))).sort((a,b) => b.localeCompare(a))], [allCompanies]);
  const roles = useMemo(() => ['all', ...Array.from(new Set(allCompanies.map(c => c.role)))], [allCompanies]);

  const filteredCompanies = useMemo(() => {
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
            <Select value={yearFilter} onValueChange={setYearFilter}>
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
            <Select value={roleFilter} onValueChange={setRoleFilter}>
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
      
      {filteredCompanies.length > 0 ? (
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
