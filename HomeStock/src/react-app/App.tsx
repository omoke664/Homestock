import { BrowserRouter as Router, Routes, Route } from "react-router";
import { AuthProvider, useAuth } from "@/react-app/hooks/useAuth";
import { ModeProvider } from "@/react-app/hooks/useMode";
import Layout from "@/react-app/components/Layout";
import AuthPage from "@/react-app/components/AuthPage";
import HomePage from "@/react-app/pages/Home";
import InventoryPage from "@/react-app/pages/Inventory";
import BillsPage from "@/react-app/pages/Bills";
import SuggestionsPage from "@/react-app/pages/Suggestions";
import FinancePage from "@/react-app/pages/Finance";
import ReportsPage from "@/react-app/pages/Reports";
import HouseholdsPage from "@/react-app/pages/Households";
import SettingsPage from "@/react-app/pages/Settings";
import { Loader2 } from 'lucide-react';

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
        <div className="animate-spin">
          <Loader2 className="w-10 h-10 text-blue-600" />
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  return (
    <ModeProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/inventory" element={<InventoryPage />} />
          <Route path="/bills" element={<BillsPage />} />
          <Route path="/suggestions" element={<SuggestionsPage />} />
          <Route path="/finance" element={<FinancePage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/households" element={<HouseholdsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </Layout>
    </ModeProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}
