import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { MoleculeProvider } from "@/hooks/use-molecule";
import { Layout } from "@/components/layout";
import NotFound from "@/pages/not-found";

// Import pages (we will create these)
import Home from "@/pages/home";
import Analyze from "@/pages/analyze";
import RoutesPage from "@/pages/routes-page";
import Explain from "@/pages/explain";
import Validate from "@/pages/validate";
import Report from "@/pages/report";
import Solvents from "@/pages/solvents";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/analyze">
        <Layout><Analyze /></Layout>
      </Route>
      <Route path="/routes">
        <Layout><RoutesPage /></Layout>
      </Route>
      <Route path="/explain">
        <Layout><Explain /></Layout>
      </Route>
      <Route path="/validate">
        <Layout><Validate /></Layout>
      </Route>
      <Route path="/report/:id">
        <Layout><Report /></Layout>
      </Route>
      <Route path="/solvents">
        <Layout><Solvents /></Layout>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <MoleculeProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
        </MoleculeProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
