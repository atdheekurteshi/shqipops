import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ScrollToTarget } from './components/ScrollToTarget';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import NotFound from './pages/NotFound';
import { LanguageProvider } from './contexts/LanguageContext';
import { AuthProvider, ProtectedRoute } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';

// Loaded when opened, so that visitors of the home page don't download the terminal and the lesson pages.
const Dashboard = lazy(() => import('./pages/Dashboard'));
const ModuleView = lazy(() => import('./pages/ModuleView'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const Diagnostics = lazy(() => import('./pages/Diagnostics'));
const Account = lazy(() => import('./pages/Account'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const Legal = lazy(() => import('./pages/Legal'));

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <div className="min-h-screen bg-[#050505] text-zinc-50 font-sans selection:bg-emerald-500/30 relative overflow-x-clip">
              {/* Atmospheric Background */}
              <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-emerald-500/10 blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-cyan-500/10 blur-[120px]" />
              </div>
              
              <div className="relative z-10">
                <Navbar />
                <main className="pt-[calc(4rem+env(safe-area-inset-top))] sm:pt-20 pb-8 min-h-[calc(100vh-5rem)]">
                  <ScrollToTarget />
                  <ErrorBoundary><Suspense fallback={<div role="status" aria-label="Loading" className="min-h-[60vh]" />}><Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    
                    {/* Protected Zero-Trust Routes */}
                    <Route 
                      path="/dashboard" 
                      element={
                        <ProtectedRoute>
                          <Dashboard />
                        </ProtectedRoute>
                      } 
                    />
                    <Route 
                      path="/module/:id" 
                      element={
                        <ProtectedRoute>
                          <ModuleView />
                        </ProtectedRoute>
                      } 
                    />
                    <Route 
                      path="/diagnostics" 
                      element={
                        <ProtectedRoute adminOnly>
                          <Diagnostics />
                        </ProtectedRoute>
                      } 
                    />
                    <Route 
                      path="/admin" 
                      element={
                        <ProtectedRoute adminOnly>
                          <AdminDashboard />
                        </ProtectedRoute>
                      } 
                    />
                    
                    <Route
                      path="/account"
                      element={
                        <ProtectedRoute>
                          <Account />
                        </ProtectedRoute>
                      }
                    />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route path="/reset-password" element={<ResetPassword />} />

                    <Route path="/terms" element={<Legal page="terms" />} />
                    <Route path="/privacy" element={<Legal page="privacy" />} />
                    <Route path="/cookies" element={<Legal page="cookies" />} />
                    <Route path="/refunds" element={<Legal page="refunds" />} />
                    <Route path="*" element={<NotFound />} />
                  </Routes></Suspense></ErrorBoundary>
                </main>
                <Footer />
              </div>
            </div>
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}
