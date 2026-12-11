import { Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import ChatPage from './pages/ChatPage';

function AppFallback() {
  return (
    <div className="flex h-screen w-screen items-center justify-center bg-[#070B14] text-slate-300">
      <div className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-900/90 px-4 py-2.5 text-xs font-medium">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
        <span>Loading workspace...</span>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen w-full overflow-x-hidden bg-[#070B14] text-slate-100 antialiased selection:bg-indigo-500/30 selection:text-indigo-200">
          <Suspense fallback={<AppFallback />}>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route
                path="/chat"
                element={
                  <ProtectedRoute>
                    <ChatPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/chat" replace />} />
            </Routes>
          </Suspense>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
