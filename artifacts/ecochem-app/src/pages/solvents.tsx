import { useListSolvents } from "@workspace/api-client-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useState } from "react";
import { Search } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Solvents() {
  const { data, isLoading, error } = useListSolvents();
  const [search, setSearch] = useState("");

  const getBadgeVariant = (solventClass: string | undefined) => {
    switch (solventClass?.toLowerCase()) {
      case "recommended": return "default";
      case "problematic": return "secondary";
      case "hazardous": return "destructive";
      default: return "outline";
    }
  };
  
  const getBadgeClass = (solventClass: string | undefined) => {
    switch (solventClass?.toLowerCase()) {
      case "recommended": return "bg-green-500/10 text-green-700 hover:bg-green-500/20 border-green-200 dark:border-green-900";
      case "problematic": return "bg-amber-500/10 text-amber-700 hover:bg-amber-500/20 border-amber-200 dark:border-amber-900";
      case "hazardous": return "bg-red-500/10 text-red-700 hover:bg-red-500/20 border-red-200 dark:border-red-900";
      default: return "";
    }
  };

  const filteredSolvents = data?.solvents?.filter((s) => 
    s.name?.toLowerCase().includes(search.toLowerCase()) ||
    s.class?.toLowerCase().includes(search.toLowerCase())
  ) || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">CHEM21 Solvent Reference</h1>
        <p className="text-muted-foreground mt-2">
          Comprehensive database of solvents with their environmental, health, and safety scores.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Solvent Database</CardTitle>
          <CardDescription>Search and filter solvents based on the CHEM21 methodology.</CardDescription>
          <div className="relative mt-4">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search solvents..."
              className="pl-9 max-w-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : error ? (
            <div className="text-destructive p-4 border border-destructive/20 rounded-md bg-destructive/10">
              Failed to load solvent data. Please try again.
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Solvent Name</TableHead>
                    <TableHead>Class</TableHead>
                    <TableHead className="text-right">Score</TableHead>
                    <TableHead className="text-right">Waste</TableHead>
                    <TableHead className="text-right">Environment</TableHead>
                    <TableHead className="text-right">Health</TableHead>
                    <TableHead className="text-right">Safety</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSolvents.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                        No solvents found matching "{search}"
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredSolvents.map((solvent, i) => (
                      <TableRow key={i}>
                        <TableCell className="font-medium">{solvent.name}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={getBadgeClass(solvent.class)}>
                            {solvent.class}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-mono">{solvent.score}</TableCell>
                        <TableCell className="text-right font-mono">{solvent.waste}</TableCell>
                        <TableCell className="text-right font-mono">{solvent.environmental}</TableCell>
                        <TableCell className="text-right font-mono">{solvent.health}</TableCell>
                        <TableCell className="text-right font-mono">{solvent.safety}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
