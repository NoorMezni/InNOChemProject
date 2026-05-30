import { useMolecule } from "@/hooks/use-molecule";
import { useAnalyzeSmiles } from "@workspace/api-client-react";
import { useEffect, useMemo } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from "recharts";
import { AlertTriangle, CheckCircle, Info, ShieldAlert, AlertOctagon, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Analyze() {
  const { smiles, markStepComplete } = useMolecule();
  const [, setLocation] = useLocation();
  const analyze = useAnalyzeSmiles();

  useEffect(() => {
    if (!smiles) {
      setLocation("/");
      return;
    }
    
    if (analyze.isIdle) {
      analyze.mutate({ data: { smiles } });
    }
  }, [smiles, analyze.isIdle, analyze.mutate, setLocation]);

  useEffect(() => {
    if (analyze.isSuccess) {
      markStepComplete(1);
    }
  }, [analyze.isSuccess, markStepComplete]);

  const radarData = useMemo(() => {
    if (!analyze.data?.toxicity?.endpoints) return [];
    const endpoints = analyze.data.toxicity.endpoints;
    return Object.keys(endpoints).map(key => ({
      subject: key.replace(/_/g, ' '),
      A: (endpoints[key].score || 0) * 100,
      fullMark: 100,
    }));
  }, [analyze.data]);

  if (!smiles) return null;

  if (analyze.isPending) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Early Risk Screening</h1>
          <p className="text-muted-foreground mt-2">Analyzing molecule structure: <code className="bg-muted px-1 rounded">{smiles}</code></p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-48 col-span-3" />
          <Skeleton className="h-96 col-span-2" />
          <Skeleton className="h-96 col-span-1" />
        </div>
      </div>
    );
  }

  if (analyze.isError) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Early Risk Screening</h1>
        </div>
        <Card className="border-destructive">
          <CardHeader className="text-destructive">
            <CardTitle className="flex items-center gap-2"><AlertOctagon /> Analysis Failed</CardTitle>
            <CardDescription className="text-destructive/80">Could not analyze the provided SMILES string.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <code className="block p-4 bg-muted rounded-md">{smiles}</code>
            <Button onClick={() => analyze.mutate({ data: { smiles } })} variant="outline">
              <RotateCcw className="w-4 h-4 mr-2" /> Retry Analysis
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const result = analyze.data;
  if (!result) return null;

  const decision = result.preliminary_decision?.decision;
  const decisionColors = {
    APPROVE: "bg-green-500/10 text-green-700 border-green-200 dark:border-green-900",
    REDESIGN: "bg-amber-500/10 text-amber-700 border-amber-200 dark:border-amber-900",
    STOP: "bg-red-500/10 text-red-700 border-red-200 dark:border-red-900",
  };

  const riskColors = {
    LOW: "bg-green-500 text-white",
    MEDIUM: "bg-amber-500 text-white",
    HIGH: "bg-red-500 text-white",
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Early Risk Screening</h1>
          <p className="text-muted-foreground mt-2 font-mono">{smiles}</p>
        </div>
        <Button onClick={() => setLocation("/routes")}>
          Continue to Routes
        </Button>
      </div>

      {decision && (
        <Card className={cn("border-2", decisionColors[decision as keyof typeof decisionColors])}>
          <CardContent className="pt-6 flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <div className="text-sm font-semibold uppercase tracking-wider mb-1 opacity-80">Preliminary Verdict</div>
              <div className="text-4xl font-bold tracking-tight">{decision}</div>
            </div>
            
            <div className="flex-1 max-w-xl space-y-2">
              <h4 className="font-semibold text-sm">Reasoning:</h4>
              <ul className="list-disc pl-5 text-sm space-y-1">
                {result.preliminary_decision?.reasoning?.map((r, i) => <li key={i}>{r}</li>)}
              </ul>
            </div>
            
            <div className="text-center shrink-0">
              <div className="text-sm font-semibold uppercase tracking-wider mb-1 opacity-80">GreenScore</div>
              <div className="text-5xl font-mono font-bold tracking-tighter">
                {result.preliminary_decision?.green_score}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="col-span-1 md:col-span-2">
          <CardHeader>
            <CardTitle>Toxicity Profile</CardTitle>
            <CardDescription>Radar analysis across 12 toxicological endpoints.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[400px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--color-muted-foreground)', fontSize: 12 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} />
                  <Radar name="Toxicity Score" dataKey="A" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.3} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Risk Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b">
                <span className="font-medium">Toxicity Risk</span>
                <Badge className={cn(riskColors[result.toxicity?.risk_level as keyof typeof riskColors] || "")}>
                  {result.toxicity?.risk_level}
                </Badge>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="font-medium">Model Confidence</span>
                <span className="font-mono">{(result.toxicity?.confidence || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="font-medium">Molecular Weight</span>
                <span className="font-mono">{result.molecular_weight?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="font-medium">Formula</span>
                <span className="font-mono">{result.molecular_formula}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>SVHC Regulatory Check</CardTitle>
              <CardDescription>Substances of Very High Concern screening</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                {result.svhc?.reach_flag ? (
                  <ShieldAlert className="w-8 h-8 text-destructive" />
                ) : (
                  <CheckCircle className="w-8 h-8 text-green-500" />
                )}
                <div>
                  <div className="font-medium">REACH Flag: {result.svhc?.reach_flag ? "TRIGGERED" : "CLEAR"}</div>
                  <div className="text-sm text-muted-foreground">
                    Max similarity: {(result.svhc?.max_similarity || 0).toFixed(2)}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      {result.toxicity?.structural_alerts && result.toxicity.structural_alerts.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4">Structural Alerts</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {result.toxicity.structural_alerts.map((alert, i) => (
              <Card key={i} className="border-l-4 border-l-destructive">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-destructive" />
                    {alert.name}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{alert.description}</p>
                  <div className="mt-2">
                    <Badge variant="outline" className="text-xs">Severity: {alert.severity}</Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
