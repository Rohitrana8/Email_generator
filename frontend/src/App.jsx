import { useState, useEffect } from "react";
import { AuthProvider, useAuth } from "./contexts/AuthContext.jsx";
import { LandingPage } from "./pages/LandingPage.jsx";
import { AuthPage } from "./components/auth/AuthPage.jsx";
import { GeneratorPage } from "./pages/GeneratorPage.jsx";
import { HistoryPage } from "./pages/HistoryPage.jsx";
import { Navbar } from "./components/layout/Navbar.jsx";
import { Footer } from "./components/layout/Footer.jsx";
import "./App.css";

function AppContent() {
  const { user, loading } = useAuth();
  const [page, setPage] = useState("landing");

  useEffect(() => {
    if (!loading && user) {
      setPage("generator");
    }
  }, [user, loading]);

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!user && page === "landing") {
    return (
      <LandingPage
        onLogin={() => setPage("auth")}
        onRegister={() => setPage("auth")}
      />
    );
  }

  if (!user && page === "auth") {
    return <AuthPage onBack={() => setPage("landing")} />;
  }

  return (
    <div className="app">
      <Navbar page={page} setPage={setPage} />
      {page === "generator" && <GeneratorPage />}
      {page === "history" && <HistoryPage />}
      <Footer />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;