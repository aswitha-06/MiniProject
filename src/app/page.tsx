import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Briefcase, BarChart, Lightbulb } from "lucide-react";
import { Card } from "@/components/ui/card";

const features = [
  {
    icon: Briefcase,
    title: "Company History",
    description: "Access detailed records of companies, including roles, CTC, and eligibility criteria.",
  },
  {
    icon: BarChart,
    title: "Selection Statistics",
    description: "Analyze branch-wise selection data and placement success rates to see the trends.",
  },
  {
    icon: Lightbulb,
    title: "Interview Insights",
    description: "Get insights into interview rounds, question patterns, and difficulty levels for each company.",
  },
];


export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center text-center space-y-16">
      <div className="flex flex-col items-center space-y-6">
        <h1 className="text-4xl md:text-6xl font-bold font-headline tracking-tight text-primary">
          Centralized Placement History Portal
        </h1>
        <p className="max-w-2xl text-lg md:text-xl text-foreground/80">
          Access past company details, interview rounds, and selection trends in one place.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <Button asChild size="lg">
            <Link href="/companies">
              View Companies <ArrowRight className="ml-2" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="secondary">
            <Link href="/history">Placement History</Link>
          </Button>
        </div>
      </div>

      <section className="w-full max-w-5xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature) => (
              <Card key={feature.title} className="text-center p-6 flex flex-col items-center">
                <div className="mb-4 flex items-center justify-center rounded-lg bg-primary p-3">
                    <feature.icon className="h-8 w-8 text-primary-foreground" />
                </div>
                <h3 className="mb-2 text-xl font-bold">{feature.title}</h3>
                <p className="text-foreground/70 flex-grow">{feature.description}</p>
              </Card>
            ))}
        </div>
      </section>

    </div>
  );
}
