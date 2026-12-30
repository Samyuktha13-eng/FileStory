import { lazy, Suspense, useState, type PropsWithChildren } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import ErrorMessage from "./components/common/ErrorMessage";
import Loading from "./components/common/Loading";
import Footer from "./components/layout/Footer";
import Navbar from "./components/layout/Navbar";
import Sidebar from "./components/layout/Sidebar";
import { CompanyDataProvider, useCompanyData } from "./hooks/useCompanyData";
import { AIChatProvider } from "./hooks/useAIChat";
import { SimulationSessionProvider } from "./hooks/useSimulationSession";
import { ThemeProvider } from "./hooks/useTheme";

const AIAnalyst = lazy(() => import("./pages/AIAnalyst"));
const CompanyStory = lazy(() => import("./pages/Timeline"));
const Filings = lazy(() => import("./pages/Filings"));
const Financials = lazy(() => import("./pages/Financials"));
const ForecastPerformance = lazy(() => import("./pages/ForecastPerformance"));
const GetStarted = lazy(() => import("./pages/GetStarted"));
const Overview = lazy(() => import("./pages/Overview"));
const WhatIfSimulator = lazy(() => import("./pages/WhatIfSimulator"));

function PageTransition({ children }: PropsWithChildren) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      animate={{ opacity: 1, y: 0 }}
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      exit={reduceMotion ? undefined : { opacity: 0, y: -5 }}
      transition={{ duration: reduceMotion ? 0 : 0.2, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

function AppFrame() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { isLoading, error, reload } = useCompanyData();

  return (
    <div className="min-h-screen bg-[var(--page)] text-[var(--text)]">
      <Navbar onMenuClick={() => setMobileOpen(true)} />
      <div className="flex min-h-[calc(100vh-72px)]">
        <Sidebar mobileOpen={mobileOpen} onNavigate={() => setMobileOpen(false)} />
        <main className="min-w-0 flex-1" id="main-content">
          <div className="mx-auto flex min-h-full w-full max-w-[1500px] flex-col px-4 py-6 sm:px-6 sm:py-8 lg:px-9 xl:px-11">
            {isLoading ? (
              <Loading />
            ) : error ? (
              <ErrorMessage message={error} onRetry={reload} />
            ) : (
              <AnimatePresence mode="wait">
                <Suspense fallback={<Loading message="Opening this view…" />}>
                  <Routes location={location} key={location.pathname}>
                    <Route path="/app" element={<PageTransition><Overview /></PageTransition>} />
                    <Route path="/story" element={<PageTransition><CompanyStory /></PageTransition>} />
                    <Route path="/financials" element={<PageTransition><Financials /></PageTransition>} />
                    <Route path="/forecast-performance" element={<PageTransition><ForecastPerformance /></PageTransition>} />
                    <Route path="/what-if" element={<PageTransition><WhatIfSimulator /></PageTransition>} />
                    <Route path="/filings" element={<PageTransition><Filings /></PageTransition>} />
                    <Route path="/ai-analyst" element={<PageTransition><AIAnalyst /></PageTransition>} />
                    <Route path="/timeline" element={<Navigate to="/story" replace />} />
                    <Route path="/data-quality" element={<Navigate to="/filings" replace />} />
                    <Route path="/methodology" element={<Navigate to="/filings" replace />} />
                    <Route path="/overview" element={<Navigate to="/app" replace />} />
                    <Route path="*" element={<Navigate to="/app" replace />} />
                  </Routes>
                </Suspense>
              </AnimatePresence>
            )}
            <div className="mt-auto">
              <Footer />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

function ApplicationProviders({ children }: PropsWithChildren) {
  return (
    <CompanyDataProvider>
      <SimulationSessionProvider>
        <AIChatProvider>{children}</AIChatProvider>
      </SimulationSessionProvider>
    </CompanyDataProvider>
  );
}

function AppRoutes() {
  const location = useLocation();

  if (location.pathname === "/") {
    return (
      <Suspense fallback={<Loading message="Opening FileStory…" />}>
        <GetStarted />
      </Suspense>
    );
  }

  return (
    <ApplicationProviders>
      <AppFrame />
    </ApplicationProviders>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AppRoutes />
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
