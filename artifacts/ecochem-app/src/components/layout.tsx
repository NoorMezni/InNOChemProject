import { Link, useLocation } from "wouter";
import { useMolecule } from "@/hooks/use-molecule";
import { CheckCircle2, Beaker, FlaskConical, BarChart3, ShieldCheck, HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { smiles, completedSteps } = useMolecule();

  const steps = [
    { num: 1, path: "/analyze", label: "Early Risk Screening", icon: ShieldCheck },
    { num: 2, path: "/routes", label: "Synthesis Routes", icon: FlaskConical },
    { num: 4, path: "/explain", label: "XAI Explainability", icon: BarChart3 },
    { num: 5, path: "/validate", label: "HITL Validation", icon: CheckCircle2 },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-mono font-semibold text-lg">
            <Beaker className="h-5 w-5 text-primary" />
            <span>EcoChem Sentinel</span>
          </Link>
          <nav className="flex items-center gap-6">
            <Link href="/solvents" className="text-sm font-medium text-muted-foreground hover:text-foreground">
              Solvent Database
            </Link>
          </nav>
        </div>
      </header>
      
      <div className="flex-1 flex container mx-auto px-4 py-8 gap-8">
        <aside className="w-64 shrink-0 flex flex-col gap-2">
          {steps.map((step) => {
            const isActive = location === step.path;
            const isCompleted = completedSteps.includes(step.num);
            const isAccessible = !!smiles || step.num === 1;

            return (
              <Link 
                key={step.num} 
                href={isAccessible ? step.path : "#"}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                  isActive ? "bg-primary text-primary-foreground" : "hover:bg-muted text-muted-foreground",
                  !isAccessible && "opacity-50 cursor-not-allowed"
                )}
                onClick={(e) => { if (!isAccessible) e.preventDefault(); }}
              >
                <step.icon className="h-4 w-4" />
                <span>Step {step.num}: {step.label}</span>
                {isCompleted && !isActive && <CheckCircle2 className="h-4 w-4 ml-auto text-green-500" />}
              </Link>
            )
          })}
        </aside>
        
        <main className="flex-1 min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
