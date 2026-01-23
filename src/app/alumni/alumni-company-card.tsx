'use client';

import { useState } from 'react';
import type { Company } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Edit } from 'lucide-react';
import AlumniContributionForm from './alumni-contribution-form';

interface AlumniCompanyCardProps {
  company: Company;
}

export default function AlumniCompanyCard({ company }: AlumniCompanyCardProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);

  return (
    <>
      <Card className="flex flex-col transition-shadow duration-300 hover:shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline">{company.name}</CardTitle>
          <CardDescription>{company.role}</CardDescription>
        </CardHeader>
        <CardContent className="flex-grow">
            <p className="text-sm text-foreground/80">
                Last visited in {company.year}
            </p>
        </CardContent>
        <CardFooter>
          <Button className="w-full" onClick={() => setIsFormOpen(true)}>
            <Edit className="mr-2 h-4 w-4" />
            Add Your Insights
          </Button>
        </CardFooter>
      </Card>
      <AlumniContributionForm 
        isOpen={isFormOpen}
        setIsOpen={setIsFormOpen}
        company={company}
      />
    </>
  );
}
