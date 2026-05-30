import React, { createContext, useContext, useState, ReactNode } from "react";

interface MoleculeContextType {
  smiles: string | null;
  setSmiles: (smiles: string | null) => void;
  completedSteps: number[];
  markStepComplete: (step: number) => void;
}

const MoleculeContext = createContext<MoleculeContextType | undefined>(undefined);

export function MoleculeProvider({ children }: { children: ReactNode }) {
  const [smiles, setSmiles] = useState<string | null>(null);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  const markStepComplete = (step: number) => {
    setCompletedSteps((prev) => Array.from(new Set([...prev, step])));
  };

  return (
    <MoleculeContext.Provider value={{ smiles, setSmiles, completedSteps, markStepComplete }}>
      {children}
    </MoleculeContext.Provider>
  );
}

export function useMolecule() {
  const context = useContext(MoleculeContext);
  if (context === undefined) {
    throw new Error("useMolecule must be used within a MoleculeProvider");
  }
  return context;
}
