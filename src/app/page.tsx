import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center text-center">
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
    </div>
  );
}
