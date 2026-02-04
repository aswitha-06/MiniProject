import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Lightbulb, Target, CheckCircle } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold font-headline text-primary">About PlaceArchive</h1>
          <p className="mt-2 text-lg text-foreground/80">
            Your centralized hub for college placement information.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="text-primary" />
              Our Mission
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-foreground/90">
              PlaceArchive was created to bridge the information gap for students preparing for campus placements. We believe that access to historical placement data can significantly improve preparation strategies, boost confidence, and help students target the right companies. Our goal is to provide a simple, clean, and effective platform for accessing this crucial information.
            </p>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="text-destructive" />
                The Problem
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-foreground/90">
                Historically, placement data has been scattered across various sources: senior notes, department records, or informal chat groups. This makes it difficult for students to get a clear and consolidated view of a company's hiring process, the roles they offer, and the skills they value. The lack of a centralized system leads to repeat work, misinformation, and unnecessary anxiety during the crucial placement season.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="text-green-600" />
                The Solution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-foreground/90">
                PlaceArchive provides a single, unified portal to view all past placement records. Students can easily search for companies, filter by roles or years, and analyze trends. By presenting clear, structured data on interview rounds, CTCs, and selection counts, we empower students to prepare more effectively and make informed decisions about their career paths.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
