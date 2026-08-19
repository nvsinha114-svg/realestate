import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

// Components
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';

// Layouts
import DashboardLayout from './layouts/DashboardLayout';

// Pages
import Landing from './pages/Landing/Landing';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import Properties from './pages/Properties/Properties';
import PropertyDetail from './pages/Properties/PropertyDetail';
import Dashboard from './pages/Dashboard/Dashboard';
import AddProperty from './pages/Dashboard/AddProperty';

// AI Pages
import AiInsights from './pages/AI/AiInsights';
import AiInvestment from './pages/AI/AiInvestment';
import AiDocument from './pages/AI/AiDocument';
import AiDescription from './pages/AI/AiDescription';
import AiCompare from './pages/AI/AiCompare';
import AiChat from './pages/AI/AiChat';

// Admin Pages
import AdminDashboard from './pages/Admin/AdminDashboard';

const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/properties" element={<Properties />} />
          <Route path="/properties/:id" element={<PropertyDetail />} />

          {/* Protected Dashboard Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="properties" element={<Properties />} />
            <Route path="add-property" element={<AddProperty />} />
            <Route path="ai-insights" element={<AiInsights />} />
            <Route path="investment-analyzer" element={<AiInvestment />} />
            <Route path="compare" element={<AiCompare />} />
            <Route path="document-analysis" element={<AiDocument />} />
            <Route path="description-generator" element={<AiDescription />} />
            <Route path="ai-assistant" element={<AiChat />} />

            {/* Admin Only Routes */}
            <Route
              path="admin"
              element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              }
            />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
