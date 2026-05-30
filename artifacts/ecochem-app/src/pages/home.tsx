import { useState } from "react";
import { useLocation } from "wouter";
import { useMolecule } from "@/hooks/use-molecule";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Beaker, ArrowRight, Activity } from "lucide-react";
import { useChemHealth } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";

const PRESETS = [
  { name: "Aspirin", smiles: "CC(=O)OC1=CC=CC=C1C(=O)O" },
  { name: "Caffeine", smiles: "CN1C=NC2=C1C(=O)N(C(=O)N2C)C" },
  { name: "Benzene", smiles: "C1=CC=CC=C1" },
];

export default function Home() {
  const [localSmiles, setLocalSmiles] = useState("");
  const [, setLocation] = useLocation();
  const { setSmiles } = useMolecule();
  
  const { data: health } = useChemHealth();

  const handleStart = (smilesToUse: string) => {
    if (!smilesToUse.trim()) return;
    setSmiles(smilesToUse.trim());
    setLocation("/analyze");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="max-w-2xl w-full space-y-8">
        <div className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-6">
            <Beaker className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-foreground">EcoChem Sentinel</h1>
          <p className="text-lg text-muted-foreground">
            AI-powered green chemistry decision support system. Evaluate toxicity, synthesis routes, and environmental impact.
          </p>
          
          {health && (
            <Badge variant="outline" className="gap-1 font-mono">
              <Activity className="w-3 h-3 text-green-500" />
              Engine Online: {health.version || "v1.0.0"}
            </Badge>
          )}
        </div>

        <Card className="border-2">
          <CardHeader>
            <CardTitle>Initialize Pipeline</CardTitle>
            <CardDescription>Enter a SMILES string to begin the 5-step analysis pipeline.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex gap-2">
              <Input 
                value={localSmiles}
                onChange={(e) => setLocalSmiles(e.target.value)}
                placeholder="e.g. CC(=O)OC1=CC=CC=C1C(=O)O"
                className="font-mono text-sm"
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleStart(localSmiles);
                }}
              />
              <Button onClick={() => handleStart(localSmiles)} disabled={!localSmiles.trim()}>
                Start Analysis <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
            
            <div className="space-y-3">
              <p className="text-sm font-medium text-muted-foreground">Or select a preset molecule:</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {PRESETS.map((preset) => (
                  <Button 
                    key={preset.name}
                    variant="outline" 
                    className="justify-start font-mono text-xs"
                    onClick={() => handleStart(preset.smiles)}
                  >
                    {preset.name}
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
