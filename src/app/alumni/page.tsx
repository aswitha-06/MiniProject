import AlumniCompaniesList from "./alumni-companies-list";

export default function AlumniPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold font-headline text-primary">Alumni Portal</h1>
          <p className="mt-2 text-lg text-foreground/80">
            Share your experience and help current students. Select a company to add your insights.
          </p>
        </div>
        <AlumniCompaniesList />
      </div>
    </div>
  );
}
