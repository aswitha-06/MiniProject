import type { Company } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, Users, Briefcase, IndianRupee } from 'lucide-react';
import CompanySummary from './company-summary';

interface CompanyCardProps {
  company: Company;
}

const InfoRow = ({ icon: Icon, text }: { icon: React.ElementType, text: string | number }) => (
  <div className="flex items-center text-sm text-foreground/80">
    <Icon className="w-4 h-4 mr-2 shrink-0" />
    <span>{text}</span>
  </div>
);

export default function CompanyCard({ company }: CompanyCardProps) {
  return (
    <Card className="flex flex-col transition-shadow duration-300 hover:shadow-lg">
      <CardHeader>
        <CardTitle className="font-headline">{company.name}</CardTitle>
        <CardDescription>{company.role}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow space-y-3">
        <InfoRow icon={IndianRupee} text={`${company.ctc} LPA`} />
        <InfoRow icon={Calendar} text={`${company.year}`} />
        <InfoRow icon={Users} text={`${company.selectedCount} students selected`} />
      </CardContent>
      <CardFooter className="flex justify-between items-center">
         <Badge variant="secondary">{company.role}</Badge>
         <CompanySummary company={company} />
      </CardFooter>
    </Card>
  );
}
