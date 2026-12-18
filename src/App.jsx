import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider } from '@/lib/AuthContext';
import ScrollToTop from './components/ScrollToTop';
import ThemeProvider from './components/ThemeProvider';
import AppLayout from '@/components/AppLayout';
import RequireAuth from '@/components/RequireAuth';
import RequireBuilderAccess from '@/components/RequireBuilderAccess';

// Add page imports here
import Dashboard from '@/pages/Dashboard';
import Apps from '@/pages/Apps';
import AppBuilder from '@/pages/AppBuilder';
import AIBuilder from '@/pages/AIBuilder';
import AIStudio from '@/pages/AIStudio';
import BuilderEditor from '@/pages/BuilderEditor';
import PublishedSite from '@/pages/PublishedSite';
import DesktopBuilder from '@/pages/DesktopBuilder';
import CodebaseCompiler from '@/pages/CodebaseCompiler';
import AppNew from '@/pages/AppNew';
import Builds from '@/pages/Builds';
import BuildDetail from '@/pages/BuildDetail';
import Pricing from '@/pages/Pricing';
import Settings from '@/pages/Settings';
import Security from '@/pages/Security';
import Login from '@/pages/Login';
import Register from '@/pages/Register';

const AppRoutes = () => (
  <Routes>
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />

    {/* Published builder pages render without the app shell or a session. */}
    <Route path="/site/:slug/*" element={<PublishedSite />} />

    {/* The AI studio is a full-screen workspace of its own. */}
    <Route
      path="/ai/:id"
      element={
        <RequireAuth>
          <RequireBuilderAccess>
            <AIStudio />
          </RequireBuilderAccess>
        </RequireAuth>
      }
    />

    {/* The editor is a full-screen workspace of its own. */}
    <Route
      path="/builder/:id"
      element={
        <RequireAuth>
          <RequireBuilderAccess>
            <BuilderEditor />
          </RequireBuilderAccess>
        </RequireAuth>
      }
    />

    <Route
      element={
        <RequireAuth>
          <AppLayout />
        </RequireAuth>
      }
    >
      <Route path="/" element={<Dashboard />} />
      <Route path="/apps" element={<Apps />} />
      <Route
        path="/ai"
        element={
          <RequireBuilderAccess>
            <AIBuilder />
          </RequireBuilderAccess>
        }
      />
      <Route
        path="/builder"
        element={
          <RequireBuilderAccess>
            <AppBuilder />
          </RequireBuilderAccess>
        }
      />
      <Route path="/app/new" element={<AppNew />} />
      <Route path="/apps/:id/edit" element={<AppNew />} />
      <Route path="/desktop" element={<DesktopBuilder />} />
      <Route path="/codebase" element={<CodebaseCompiler />} />
      <Route path="/builds" element={<Builds />} />
      <Route path="/builds/:id" element={<BuildDetail />} />
      <Route path="/pricing" element={<Pricing />} />
      <Route path="/settings" element={<Settings />} />
      <Route
        path="/security"
        element={
          <RequireBuilderAccess>
            <Security />
          </RequireBuilderAccess>
        }
      />
    </Route>

    <Route path="*" element={<PageNotFound />} />
  </Routes>
);


function App() {

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <ThemeProvider>
          <Router>
            <ScrollToTop />
            <AppRoutes />
          </Router>
          <Toaster />
        </ThemeProvider>
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App
