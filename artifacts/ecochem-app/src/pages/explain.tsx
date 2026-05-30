import { useMolecule } from "@/hooks/use-molecule";
import { useExplainSmiles } from "@workspace/api-client-react";
import { useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertOctagon, RotateCcw, ArrowRight } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Cell, ReferenceLine } from "recharts";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export default function Explain() {
  const { smiles, markStepComplete } = useMolecule();
  const [, setLocation] = useLocation();
  const explainMutation = useExplainSmiles();

  useEffect(() => {
    if (!smiles) {
      setLocation("/");
      return;
    }
    
    if (explainMutation.isIdle) {
      explainMutation.mutate({ data: { smiles } });
    }
  }, [smiles, explainMutation.isIdle, explainMutation.mutate, setLocation]);

  useEffect(() => {
    if (explainMutation.isSuccess) {
      markStepComplete(4);
    }
  }, [explainMutation.isSuccess, markStepComplete]);

  if (!smiles) return null;

  if (explainMutation.isPending) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">XAI Explainability</h1>
          <p className="text-muted-foreground mt-2">Computing SHAP values and extracting feature contributions...</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-96" />
          <Skeleton className="h-96" />
          <Skeleton className="h-64 col-span-2" />
        </div>
      </div>
    );
  }

  if (explainMutation.isError) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">XAI Explainability</h1>
        </div>
        <Card className="border-destructive">
          <CardHeader className="text-destructive">
            <CardTitle className="flex items-center gap-2"><AlertOctagon /> Explanation Failed</CardTitle>
            <CardDescription className="text-destructive/80">Could not compute model explanations.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <code className="block p-4 bg-muted rounded-md">{smiles}</code>
            <Button onClick={() => explainMutation.mutate({ data: { smiles } })} variant="outline">
              <RotateCcw className="w-4 h-4 mr-2" /> Retry Explain
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const data = explainMutation.data;
  if (!data) return null;

  // Format data for waterfall chart (using BarChart as a proxy)
  // Recharts doesn't have a native waterfall, but we can visualize the cumulative effect
  const waterfallData = data.waterfall?.map(step => ({
    name: step.feature,
    value: step.shap_value,
    cumulative: step.cumulative,
    isPositive: (step.shap_value || 0) > 0,
  })) || [];

  return (
    <div className="space-y-6 pb-20">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">XAI Explainability</h1>
          <p className="text-muted-foreground mt-2 font-mono">{smiles}</p>
        </div>
        <Button onClick={() => setLocation("/validate")}>
          Continue to Validation
        </Button>
      </div>

      <Card className="bg-muted/30 border-muted">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold mb-2">Model Interpretation</h3>
          <p className="text-foreground leading-relaxed">{data.interpretation}</p>
          
          <div className="flex gap-8 mt-6 pt-6 border-t border-border">
            <div>
              <div className="text-sm font-medium text-muted-foreground mb-1">Base Value</div>
              <div className="text-2xl font-mono">{data.base_value?.toFixed(3)}</div>
            </div>
            <ArrowRight className="w-6 h-6 text-muted-foreground self-center" />
            <div>
              <div className="text-sm font-medium text-muted-foreground mb-1">Predicted Value</div>
              <div className="text-2xl font-mono font-bold">{data.predicted_value?.toFixed(3)}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Feature Contributions (SHAP)</CardTitle>
            <CardDescription>How much each structural feature affects the toxicity prediction.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={waterfallData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} opacity={0.3} />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 12 }} />
                  <RechartsTooltip 
                    formatter={(value: number) => [value.toFixed(4), 'SHAP Value']}
                    contentStyle={{ borderRadius: '8px', border: '1px solid var(--color-border)', backgroundColor: 'hsl(var(--card))' }}
                  />
                  <ReferenceLine x={0} stroke="hsl(var(--muted-foreground))" />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                    {waterfallData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.isPositive ? "hsl(var(--destructive))" : "hsl(142.1 76.2% 36.3%)"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-6 mt-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-destructive" />
                <span>Increases Toxicity</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[hsl(142.1_76.2%_36.3%)]" />
                <span>Decreases Toxicity</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Atom-Level Analysis</CardTitle>
            <CardDescription>Individual atom contributions to the final risk score.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border h-[350px] overflow-auto">
              <Table>
                <TableHeader className="sticky top-0 bg-card z-10 shadow-sm">
                  <TableRow>
                    <TableHead>Idx</TableHead>
                    <TableHead>Element</TableHead>
                    <TableHead className="text-right">Contribution</TableHead>
                    <TableHead>Direction</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.atom_contributions?.map((atom, i) => {
                    const isToxic = atom.direction === 'toxic';
                    return (
                      <TableRow key={i}>
                        <TableCell className="font-mono text-muted-foreground">{atom.atom_idx}</TableCell>
                        <TableCell className="font-bold">{atom.element}</TableCell>
                        <TableCell className={cn("text-right font-mono", isToxic ? "text-destructive" : "text-green-600 dark:text-green-500")}>
                          {isToxic ? "+" : ""}{atom.contribution?.toFixed(4)}
                        </TableCell>
                        <TableCell>
                          <Badge variant={isToxic ? "destructive" : "outline"} className={!isToxic ? "bg-green-500/10 text-green-700 border-green-200 dark:border-green-900" : ""}>
                            {atom.direction}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
