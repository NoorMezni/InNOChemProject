import { useGetReport, getGetReportQueryKey } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText, ArrowLeft, ShieldCheck, Database, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Report() {
  const params = useParams();
  const id = params.id;
  
  const { data, isPending, isError } = useGetReport(id as string, {
    query: {
      queryKey: getGetReportQueryKey(id as string),
      enabled: !!id,
    }
  });

  if (!id) return null;

  if (isPending) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Skeleton className="h-12 w-1/3" />
        <Card>
          <CardHeader><Skeleton className="h-8 w-1/4" /></CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-40 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isError || !data?.report) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 text-center py-12">
        <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-2xl font-bold">Report Not Found</h2>
        <p className="text-muted-foreground mb-8">Could not load the validation report with ID: {id}</p>
        <Button asChild>
          <Link href="/">Return Home</Link>
        </Button>
      </div>
    );
  }

  const report = data.report;
  const isAgree = report.decision_agreement;
  
  const decisionColors = {
    APPROVE: "text-green-600 dark:text-green-500 bg-green-500/10",
    REDESIGN: "text-amber-600 dark:text-amber-500 bg-amber-500/10",
    STOP: "text-red-600 dark:text-red-500 bg-red-500/10",
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/"><ArrowLeft className="w-4 h-4" /></Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Validation Report</h1>
          <p className="text-muted-foreground mt-1 font-mono text-sm">ID: {data.validation_id}</p>
        </div>
      </div>

      <Card className="overflow-hidden border-2">
        <div className="bg-muted px-6 py-4 border-b flex justify-between items-center">
          <div className="flex items-center gap-2 text-sm font-medium">
            <ShieldCheck className="w-4 h-4 text-primary" />
            Official EcoChem Sentinel Record
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="w-4 h-4" />
            {report.timestamp ? new Date(report.timestamp).toLocaleString() : "Unknown Date"}
          </div>
        </div>
        
        <CardContent className="p-0">
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x border-b">
            <div className="p-6 space-y-2 bg-card">
              <div className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">System Recommendation</div>
              <div className={cn(
                "text-2xl font-bold rounded-md px-3 py-1 inline-block",
                decisionColors[report.system_recommendation as keyof typeof decisionColors]
              )}>
                {report.system_recommendation}
              </div>
            </div>
            
            <div className="p-6 space-y-2 bg-card">
              <div className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Expert Decision</div>
              <div className={cn(
                "text-2xl font-bold rounded-md px-3 py-1 inline-block",
                decisionColors[report.chemist_decision as keyof typeof decisionColors]
              )}>
                {report.chemist_decision}
              </div>
            </div>
          </div>
          
          <div className="p-6 bg-muted/10 border-b">
            <div className="flex justify-between items-center mb-4">
              <div className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Agreement Status</div>
              <Badge variant={isAgree ? "default" : "destructive"} className={isAgree ? "bg-green-500/20 text-green-700 hover:bg-green-500/20 border-green-200" : ""}>
                {isAgree ? "ALIGNED" : "OVERRIDDEN"}
              </Badge>
            </div>
            
            <div className="flex justify-between items-center">
              <div className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Target Molecule</div>
              <div className="font-mono bg-background px-3 py-1 rounded border shadow-sm">
                {data.smiles}
              </div>
            </div>
          </div>

          <div className="p-6 space-y-4 border-b">
            <div className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Expert Commentary</div>
            <div className="bg-background rounded-md border p-4 text-sm leading-relaxed whitespace-pre-wrap shadow-sm">
              {report.comment}
            </div>
          </div>
          
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-6 bg-muted/10">
            <div>
              <div className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">Reviewer</div>
              <div className="font-medium">
                {report.chemist_name || "Anonymous Expert"}
              </div>
            </div>
            
            <div>
              <div className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-2">
                <Database className="w-4 h-4" />
                Data Integrity
              </div>
              <div className="text-xs text-muted-foreground space-y-1">
                <p>GreenScore Recorded: <strong className="text-foreground">{report.green_score}</strong></p>
                <p>Dataset Refs: {Object.keys(report.datasets || {}).join(", ") || "None"}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <div className="flex justify-center">
        <Button variant="outline" asChild>
          <Link href="/">Start New Analysis</Link>
        </Button>
      </div>
    </div>
  );
}
