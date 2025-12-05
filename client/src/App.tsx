import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { NotificationProvider } from './context/NotificationContext';
import Login from './components/auth/Login';
import Dashboard from './components/dashboard/Dashboard';
import Planners from './components/planners/Planners';
import Expenses from './components/expenses/Expenses';
import Reminders from './components/reminders/Reminders';
import Settings from './components/settings/Settings';
import About from './components/pages/About.tsx';
import Contact from './components/pages/Contact.tsx';
import OrganizationManagement from './components/organization/OrganizationManagement';
import { OrganizationExpenseManagement } from './components/expense/OrganizationExpenseManagement';
import Layout from './components/layout/Layout';
import NotificationContainer from './components/layout/NotificationContainer';

function AppRoutes() {
  const { auth } = useApp();

  if (!auth.isAuthenticated) {
    return <Login />;
  }

  return (
    <Layout>
      <NotificationContainer />
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/planners" element={<Planners />} />
        <Route path="/expenses" element={<Expenses />} />
        <Route path="/org-expenses" element={<OrganizationExpenseManagement />} />
        <Route path="/reminders" element={<Reminders />} />
        <Route path="/organization" element={<OrganizationManagement />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
      </Routes>
    </Layout>
  );
}

function App() {
  return (
    <AppProvider>
      <NotificationProvider>
        <Router>
          <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <AppRoutes />
          </div>
        </Router>
      </NotificationProvider>
    </AppProvider>
  );
}

export default App;
