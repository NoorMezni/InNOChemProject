import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useMolecule } from "@/hooks/use-molecule";
import { useAnalyzeSmiles, useValidateMolecule } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, XCircle, AlertCircle, Database, Save } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

type Decision = "APPROVE" | "REDESIGN" | "STOP" | null;

export default function Validate() {
  const { smiles, markStepComplete } = useMolecule();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [decision, setDecision] = useState<Decision>(null);
  const [comment, setComment] = useState("");
  const [chemistName, setChemistName] = useState("");

  const analyze = useAnalyzeSmiles();
  const validateMutation = useValidateMolecule();

  useEffect(() => {
    if (!smiles) {
      setLocation("/");
      return;
    }
    
    if (analyze.isIdle) {
      // Re-fetch analysis if we don't have it to show context
      analyze.mutate({ data: { smiles } });
    }
  }, [smiles, analyze.isIdle, analyze.mutate, setLocation]);

  const handleSubmit = () => {
    if (!smiles || !decision || !comment.trim()) return;

    validateMutation.mutate({
      data: {
        smiles,
        decision,
        comment,
        chemist_name: chemistName || undefined
      }
    }, {
      onSuccess: (data) => {
        markStepComplete(5);
        toast({
          title: "Validation Submitted",
          description: "Your expert review has been recorded in the system.",
        });
        setLocation(`/report/${data.validation_id}`);
      },
      onError: () => {
        toast({
          title: "Submission Failed",
          description: "Could not save your validation. Please try again.",
          variant: "destructive"
        });
      }
    });
  };

  if (!smiles) return null;

  const preVerdict = analyze.data?.preliminary_decision;
  const isPending = analyze.isPending;

  return (
    <div className="space-y-6 pb-20 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">HITL Validation</h1>
        <p className="text-muted-foreground mt-2">Human-In-The-Loop expert review and final decision recording.</p>
      </div>

      <Card className="border-primary/20 bg-primary/5">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <Database className="w-5 h-5 text-primary" />
            System Recommendation Context
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isPending ? (
            <Skeleton className="h-16 w-full" />
          ) : (
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <div className="text-sm font-medium text-muted-foreground">Target Molecule</div>
                <div className="font-mono text-lg">{smiles}</div>
              </div>
              <div className="flex gap-8">
                <div>
                  <div className="text-sm font-medium text-muted-foreground">AI Verdict</div>
                  <div className={cn(
                    "font-bold text-lg",
                    preVerdict?.decision === "APPROVE" ? "text-green-600 dark:text-green-500" : 
                    preVerdict?.decision === "STOP" ? "text-red-600 dark:text-red-500" : "text-amber-600 dark:text-amber-500"
                  )}>
                    {preVerdict?.decision || "UNKNOWN"}
                  </div>
                </div>
                <div>
                  <div className="text-sm font-medium text-muted-foreground">GreenScore</div>
                  <div className="font-bold text-lg font-mono">{preVerdict?.green_score || "--"}/100</div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Expert Decision</CardTitle>
          <CardDescription>Review the AI recommendation and provide your final determination.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="space-y-3">
            <Label className="text-base">Final Verdict</Label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Button
                type="button"
                variant="outline"
                className={cn(
                  "h-24 flex flex-col items-center justify-center gap-2 border-2",
                  decision === "APPROVE" ? "border-green-500 bg-green-500/10 text-green-700 hover:bg-green-500/20" : "hover:border-green-200"
                )}
                onClick={() => setDecision("APPROVE")}
              >
                <CheckCircle2 className={cn("w-8 h-8", decision === "APPROVE" ? "text-green-600" : "text-muted-foreground")} />
                <span className="font-bold">APPROVE</span>
              </Button>
              
              <Button
                type="button"
                variant="outline"
                className={cn(
                  "h-24 flex flex-col items-center justify-center gap-2 border-2",
                  decision === "REDESIGN" ? "border-amber-500 bg-amber-500/10 text-amber-700 hover:bg-amber-500/20" : "hover:border-amber-200"
                )}
                onClick={() => setDecision("REDESIGN")}
              >
                <AlertCircle className={cn("w-8 h-8", decision === "REDESIGN" ? "text-amber-600" : "text-muted-foreground")} />
                <span className="font-bold">REDESIGN</span>
              </Button>
              
              <Button
                type="button"
                variant="outline"
                className={cn(
                  "h-24 flex flex-col items-center justify-center gap-2 border-2",
                  decision === "STOP" ? "border-red-500 bg-red-500/10 text-red-700 hover:bg-red-500/20" : "hover:border-red-200"
                )}
                onClick={() => setDecision("STOP")}
              >
                <XCircle className={cn("w-8 h-8", decision === "STOP" ? "text-red-600" : "text-muted-foreground")} />
                <span className="font-bold">STOP</span>
              </Button>
            </div>
          </div>

          <div className="space-y-3">
            <Label htmlFor="comment">Expert Commentary (Required)</Label>
            <Textarea 
              id="comment"
              placeholder="Provide reasoning for your decision, noting any specific structural alerts, toxicity endpoints, or synthesis concerns..."
              className="min-h-[120px]"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </div>

          <div className="space-y-3">
            <Label htmlFor="chemist_name">Chemist Name / ID (Optional)</Label>
            <Input 
              id="chemist_name"
              placeholder="e.g. Dr. Jane Smith"
              value={chemistName}
              onChange={(e) => setChemistName(e.target.value)}
              className="max-w-md"
            />
          </div>
        </CardContent>
        <CardFooter className="border-t bg-muted/20 px-6 py-4 flex justify-between items-center">
          <div className="text-sm text-muted-foreground">
            This action will generate an immutable validation report.
          </div>
          <Button 
            onClick={handleSubmit} 
            disabled={!decision || !comment.trim() || validateMutation.isPending}
            className="min-w-[150px]"
          >
            {validateMutation.isPending ? "Submitting..." : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Submit Validation
              </>
            )}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
