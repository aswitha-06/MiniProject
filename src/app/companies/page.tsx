import { companies } from "@/lib/data";
import CompaniesList from "./companies-list";

export default function CompaniesPage() {
  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold font-headline text-primary">Company Directory</h1>
        <p className="mt-2 text-lg text-foreground/80">
          Find information about companies that have visited our campus.
        </p>
      </div>
      <CompaniesList allCompanies={companies} />
    </div>
  );
}
