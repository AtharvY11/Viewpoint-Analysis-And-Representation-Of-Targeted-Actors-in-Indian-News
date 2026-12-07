import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Home } from '@/pages/Home';
import { About } from '@/pages/About';
import { Login } from '@/pages/Login';
import { Register } from '@/pages/Register';
import { Analyze } from '@/pages/Analyze';
import { Results } from '@/pages/Results';
import { Statistics } from '@/pages/Statistics';
import { History } from '@/pages/History';
import { Profile } from '@/pages/Profile';
import { Settings } from '@/pages/Settings';
import { VerifyEmail, ResetPassword } from '@/pages/OtherPages';
import { IdleTimer } from '@/auth/IdleTimer';
import { RouteGuard } from '@/auth/RouteGuard';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <div className="flex flex-col min-h-screen bg-paper dark:bg-olive text-olive dark:text-paper transition-colors selection:bg-sage selection:text-olive">
          <Navbar />
          <IdleTimer />
          <main className="flex-grow">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/verify-email" element={<VerifyEmail />} />
              <Route path="/reset-password" element={<ResetPassword />} />

              {/* Analysis & Results Routes */}
              <Route path="/analyze" element={<Analyze />} />
              <Route path="/results/:id" element={<Results />} />
              <Route path="/statistics/:id" element={<Statistics />} />

              {/* Protected User Routes */}
              <Route
                path="/history"
                element={
                  <RouteGuard>
                    <History />
                  </RouteGuard>
                }
              />
              <Route
                path="/profile"
                element={
                  <RouteGuard>
                    <Profile />
                  </RouteGuard>
                }
              />
              <Route
                path="/settings"
                element={
                  <RouteGuard>
                    <Settings />
                  </RouteGuard>
                }
              />

              {/* 404 Fallback */}
              <Route path="*" element={<Home />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

export default App;
