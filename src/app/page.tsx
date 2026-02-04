import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Briefcase, BarChart, Lightbulb, Building, Users, IndianRupee, CalendarDays, History, ClipboardList, TrendingUp, Brain } from "lucide-react";
import { Card } from "@/components/ui/card";
import ImageSlideshow from "@/components/image-slideshow";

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

const stats = [
    { icon: Building, value: "50+", label: "Total Companies" },
    { icon: Users, value: "350+", label: "Students Placed" },
    { icon: IndianRupee, value: "24 LPA", label: "Highest CTC" },
    { icon: CalendarDays, value: "2025", label: "Latest Placement" },
];

const howItWorks = [
  {
    icon: History,
    step: 1,
    title: "Browse Past Records",
    description: "Explore past company records to understand their hiring patterns.",
  },
  {
    icon: ClipboardList,
    step: 2,
    title: "Analyze Interviews",
    description: "Analyze interview rounds and the types of questions asked.",
  },
  {
    icon: TrendingUp,
    step: 3,
    title: "Track Selection Trends",
    description: "See which branches and skills are in demand.",
  },
  {
    icon: Brain,
    step: 4,
    title: "Prepare Smarter",
    description: "Use data-driven insights to focus your placement preparation.",
  },
];


export default function Home() {
  return (
    <div>
      {/* Hero Section */}
      <section className="relative w-full flex flex-col items-center justify-center text-center space-y-6 min-h-[60vh] md:min-h-[70vh]">
        <div className="absolute inset-0 z-0">
          <ImageSlideshow />
          <div className="absolute inset-0 bg-black/60" /> {/* Overlay */}
        </div>
        <div className="relative z-10 flex flex-col items-center space-y-6 px-4 py-8">
          <h1 className="text-4xl md:text-6xl font-bold font-headline tracking-tight text-white drop-shadow-md">
            Centralized Placement History Portal
          </h1>
          <p className="max-w-2xl text-lg md:text-xl text-white/90 drop-shadow-sm">
            Access past company details, interview rounds, and selection trends in one place.
          </p>
          <p className="mt-2 text-sm text-white/80 max-w-lg drop-shadow-sm">
            Login to access personalized placement history and placement insights.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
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
      </section>

      <div className="container mx-auto px-4 py-8 space-y-20 mt-12 md:mt-20">
        {/* Quick Statistics Section */}
        <section className="w-full max-w-5xl mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
                {stats.map((stat) => (
                  <Card key={stat.label} className="text-center p-6 flex flex-col items-center justify-center transition-transform duration-300 transform hover:-translate-y-2 hover:shadow-xl">
                    <stat.icon className="h-10 w-10 text-primary mb-3" />
                    <p className="text-3xl font-bold">{stat.value}</p>
                    <p className="text-foreground/70 mt-1">{stat.label}</p>
                  </Card>
                ))}
            </div>
        </section>

        {/* Features Section */}
        <section className="w-full max-w-5xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {features.map((feature) => (
                  <Card key={feature.title} className="text-center p-6 flex flex-col items-center transition-transform duration-300 transform hover:-translate-y-2 hover:shadow-xl">
                    <div className="mb-4 flex items-center justify-center rounded-lg bg-primary p-3">
                        <feature.icon className="h-8 w-8 text-primary-foreground" />
                    </div>
                    <h3 className="mb-2 text-xl font-bold">{feature.title}</h3>
                    <p className="text-foreground/70 flex-grow">{feature.description}</p>
                  </Card>
                ))}
            </div>
        </section>

        {/* How It Works Section */}
        <section className="w-full py-16 bg-secondary/50 rounded-lg">
            <div className="container mx-auto px-4 max-w-5xl">
                <h2 className="text-3xl font-bold text-center mb-12">How PlaceArchive Helps You</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10">
                    {howItWorks.map((step) => (
                        <div key={step.step} className="text-center flex flex-col items-center">
                            <div className="relative mb-4">
                            <div className="flex items-center justify-center w-20 h-20 rounded-full bg-primary text-primary-foreground">
                                <step.icon className="h-10 w-10" />
                            </div>
                            <div className="absolute -top-2 -right-2 flex items-center justify-center w-8 h-8 rounded-full bg-background border-2 border-primary text-primary font-bold text-sm">
                                {step.step}
                            </div>
                            </div>
                            <h3 className="font-bold text-lg mb-2 mt-2">{step.title}</h3>
                            <p className="text-foreground/70 text-sm">{step.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
      </div>
    </div>
  );
}
