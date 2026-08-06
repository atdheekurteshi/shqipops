import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ModuleView from './pages/ModuleView';
import Diagnostics from './pages/Diagnostics';
import AdminDashboard from './pages/AdminDashboard';
import { LanguageProvider } from './contexts/LanguageContext';
import { AuthProvider, ProtectedRoute } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';

const LegalPlaceholder = ({ title }: { title: string }) => (
  <div className="max-w-3xl mx-auto px-4 py-20 text-zinc-300">
    <h1 className="text-3xl font-bold text-white mb-8">{title}</h1>
    <p className="mb-4">This is a legal document for ShqipOps. In a production environment, this would contain full legal text regarding your data and usage of the AI Mentor.</p>
    <p>Please note: AI terminal outputs are redacted before being stored for educational quality improvement.</p>
  </div>
);

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <div className="min-h-screen bg-[#050505] text-zinc-50 font-sans selection:bg-emerald-500/30 relative overflow-x-hidden">
              {/* Atmospheric Background */}
              <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-emerald-500/10 blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-cyan-500/10 blur-[120px]" />
              </div>
              
              <div className="relative z-10">
                <Navbar />
                <main className="pt-20 pb-8 min-h-[calc(100vh-5rem)]">
                  <Routes>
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
                        <ProtectedRoute>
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
                    
                    <Route path="/terms" element={<LegalPlaceholder title="Terms of Service" />} />
                    <Route path="/privacy" element={<LegalPlaceholder title="Privacy Policy" />} />
                    <Route path="/cookies" element={<LegalPlaceholder title="Cookie Policy" />} />
                  </Routes>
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
