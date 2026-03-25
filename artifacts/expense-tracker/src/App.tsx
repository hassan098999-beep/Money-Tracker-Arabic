import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppLayout } from "@/components/layout/AppLayout";
import Dashboard from "@/pages/Dashboard";
import Transactions from "@/pages/Transactions";
import Categories from "@/pages/Categories";
import Statistics from "@/pages/Statistics";
import Budget from "@/pages/Budget";
import Goals from "@/pages/Goals";
import Reports from "@/pages/Reports";
import Income from "@/pages/Income";
import NotFound from "@/pages/not-found";
import { PWAInstallBanner } from "@/components/PWAInstallBanner";

const queryClient = new QueryClient();

// Add search wrapper since it's just a heavily filtered transactions view
function SearchPage() {
  return <Transactions />; 
}

function Router() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/transactions" component={Transactions} />
        <Route path="/categories" component={Categories} />
        <Route path="/statistics" component={Statistics} />
        <Route path="/budget" component={Budget} />
        <Route path="/goals" component={Goals} />
        <Route path="/reports" component={Reports} />
        <Route path="/income" component={Income} />
        <Route path="/search" component={SearchPage} />
        {/* Helper route to open Add modal by defaulting to dashboard if navigated directly */}
        <Route path="/add" component={Dashboard} /> 
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
        <PWAInstallBanner />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
