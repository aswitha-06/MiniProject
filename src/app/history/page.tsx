import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { placementHistory } from "@/lib/data";

export default function HistoryPage() {
  const sortedHistory = [...placementHistory].sort((a, b) => b.year - a.year);

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold font-headline text-primary">Placement History</h1>
        <p className="mt-2 text-lg text-foreground/80">
          A detailed record of past placement drives.
        </p>
      </div>
      <div className="border rounded-lg">
        <Table>
          <TableCaption>A list of recent company placements.</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold">Company Name</TableHead>
              <TableHead className="font-semibold">Role</TableHead>
              <TableHead className="text-center font-semibold">Year</TableHead>
              <TableHead className="font-semibold">Interview Rounds</TableHead>
              <TableHead className="text-right font-semibold">Selected Count</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedHistory.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium">{item.companyName}</TableCell>
                <TableCell>{item.role}</TableCell>
                <TableCell className="text-center">{item.year}</TableCell>
                <TableCell>{item.interviewRounds}</TableCell>
                <TableCell className="text-right">{item.selectedCount}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
