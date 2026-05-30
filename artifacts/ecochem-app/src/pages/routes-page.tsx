import { useMolecule } from "@/hooks/use-molecule";
import { useGetSynthesisRoutes } from "@workspace/api-client-react";
import { useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertOctagon, RotateCcw, Award, Leaf, Beaker, FlaskConical, Droplet } from "lucide-react";
import { cn } from "@/lib/utils";

export default function RoutesPage() {
  const { smiles, markStepComplete } = useMolecule();
  const [, setLocation] = useLocation();
  const routesMutation = useGetSynthesisRoutes();

  useEffect(() => {
    if (!smiles) {
      setLocation("/");
      return;
    }
    
    if (routesMutation.isIdle) {
      routesMutation.mutate({ data: { smiles } });
    }
  }, [smiles, routesMutation.isIdle, routesMutation.mutate, setLocation]);

  useEffect(() => {
    if (routesMutation.isSuccess) {
      markStepComplete(2);
    }
  }, [routesMutation.isSuccess, markStepComplete]);

  if (!smiles) return null;

  if (routesMutation.isPending) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Synthesis Route Engine</h1>
          <p className="text-muted-foreground mt-2">Computing potential synthesis routes and evaluating green metrics...</p>
        </div>
        <div className="space-y-6">
          <Skeleton className="h-64 w-full" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Skeleton className="h-48" />
            <Skeleton className="h-48" />
            <Skeleton className="h-48" />
            <Skeleton className="h-48" />
          </div>
        </div>
      </div>
    );
  }

  if (routesMutation.isError) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Synthesis Route Engine</h1>
        </div>
        <Card className="border-destructive">
          <CardHeader className="text-destructive">
            <CardTitle className="flex items-center gap-2"><AlertOctagon /> Analysis Failed</CardTitle>
            <CardDescription className="text-destructive/80">Could not calculate synthesis routes.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <code className="block p-4 bg-muted rounded-md">{smiles}</code>
            <Button onClick={() => routesMutation.mutate({ data: { smiles } })} variant="outline">
              <RotateCcw className="w-4 h-4 mr-2" /> Retry Engine
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const data = routesMutation.data;
  if (!data?.routes) return null;

  return (
    <div className="space-y-6 pb-20">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Synthesis Route Engine</h1>
          <p className="text-muted-foreground mt-2 font-mono">{smiles}</p>
        </div>
        <Button onClick={() => setLocation("/explain")}>
          Continue to Explainability
        </Button>
      </div>

      {data.summary && (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/20 rounded-full text-primary">
                <Award className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-primary">Recommended Route</h3>
                <p className="text-sm text-primary/80">{data.summary.best_route?.name}</p>
              </div>
              <div className="ml-auto text-right">
                <div className="text-sm font-medium text-primary/80">GreenScore</div>
                <div className="text-3xl font-bold text-primary font-mono">{data.summary.best_route?.green_score}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        {data.routes.map((route, i) => {
          const isBest = route.rank === 1;
          
          return (
            <Card key={i} className={cn(isBest ? "border-primary/50 shadow-md ring-1 ring-primary/20" : "")}>
              <CardHeader className="pb-3 border-b bg-muted/20">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <span className="flex items-center justify-center bg-primary text-primary-foreground w-6 h-6 rounded-full text-xs font-bold">
                        {route.rank}
                      </span>
                      {route.name}
                    </CardTitle>
                    <CardDescription className="mt-1">
                      Reaction Type: <span className="font-mono text-foreground">{route.reaction_type}</span>
                    </CardDescription>
                  </div>
                  <div className="text-right">
                    <div className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-1">GreenScore</div>
                    <div className={cn("text-2xl font-bold font-mono", isBest ? "text-primary" : "")}>
                      {route.green_metrics?.green_score}
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                  <div className="space-y-1">
                    <div className="text-xs text-muted-foreground flex items-center gap-1"><Leaf className="w-3 h-3"/> E-Factor</div>
                    <div className="font-mono font-medium">{route.green_metrics?.e_factor?.toFixed(2)}</div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs text-muted-foreground flex items-center gap-1"><Beaker className="w-3 h-3"/> Atom Economy</div>
                    <div className="font-mono font-medium">{route.green_metrics?.atom_economy?.toFixed(1)}%</div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs text-muted-foreground flex items-center gap-1"><FlaskConical className="w-3 h-3"/> PMI</div>
                    <div className="font-mono font-medium">{route.green_metrics?.pmi?.toFixed(2)}</div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs text-muted-foreground flex items-center gap-1"><Droplet className="w-3 h-3"/> Solvent Score</div>
                    <div className="font-mono font-medium">{route.green_metrics?.solvent_score?.toFixed(1)}</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                  <div>
                    <div className="font-semibold mb-2 text-muted-foreground">Reagents</div>
                    <div className="flex flex-wrap gap-2">
                      {route.reagents?.map((r, idx) => (
                        <Badge key={idx} variant="secondary" className="font-mono font-normal">{r}</Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="font-semibold mb-2 text-muted-foreground">Solvents</div>
                    <div className="flex flex-wrap gap-2">
                      {route.solvents?.map((s, idx) => (
                        <Badge key={idx} variant="outline" className="font-mono">{s}</Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
              {route.conditions && (
                <CardFooter className="bg-muted/10 border-t py-3">
                  <div className="text-sm">
                    <span className="font-semibold text-muted-foreground mr-2">Conditions:</span>
                    {route.conditions}
                  </div>
                </CardFooter>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
