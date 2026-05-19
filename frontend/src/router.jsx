import { createBrowserRouter, Navigate } from 'react-router-dom';
import DashboardLayout from './layouts/DashboardLayout';
import ProtectedRoute from './components/ProtectedRoute';
import RoleHomeRedirect from './components/RoleHomeRedirect';
import LoginPage from './pages/auth/LoginPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import ClientDashboardPage from './pages/client/ClientDashboardPage';
import ClientsPage from './pages/clients/ClientsPage';
import ClientDetailPage from './pages/clients/ClientDetailPage';
import FacturesPage from './pages/invoices/FacturesPage';
import FactureDetailPage from './pages/invoices/FactureDetailPage';
import LivraisonsPage from './pages/deliveries/LivraisonsPage';
import LivraisonDetailPage from './pages/deliveries/LivraisonDetailPage';
import CamionsPage from './pages/trucks/CamionsPage';
import CamionDetailPage from './pages/trucks/CamionDetailPage';
import SalesPage from './pages/sales/SalesPage';
import UsersPage from './pages/users/UsersPage';
import NotificationsPage from './pages/notifications/NotificationsPage';

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <RoleHomeRedirect />,
      },
      {
        path: 'dashboard',
        element: (
          <ProtectedRoute roles={['admin']} redirectTo="/">
            <DashboardPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'mon-espace',
        element: (
          <ProtectedRoute roles={['client']} redirectTo="/">
            <ClientDashboardPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'clients',
        element: (
          <ProtectedRoute roles={['admin', 'employe']} redirectTo="/">
            <ClientsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'clients/:id',
        element: (
          <ProtectedRoute roles={['admin', 'employe']} redirectTo="/">
            <ClientDetailPage />
          </ProtectedRoute>
        ),
      },
      { path: 'factures', element: <FacturesPage /> },
      { path: 'factures/:id', element: <FactureDetailPage /> },
      { path: 'livraisons', element: <LivraisonsPage /> },
      { path: 'livraisons/:id', element: <LivraisonDetailPage /> },
      {
        path: 'camions',
        element: (
          <ProtectedRoute roles={['admin', 'logistique']} redirectTo="/">
            <CamionsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'camions/:id',
        element: (
          <ProtectedRoute roles={['admin', 'logistique']} redirectTo="/">
            <CamionDetailPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'ventes',
        element: (
          <ProtectedRoute roles={['admin', 'employe']} redirectTo="/">
            <SalesPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'utilisateurs',
        element: (
          <ProtectedRoute roles={['admin']} redirectTo="/">
            <UsersPage />
          </ProtectedRoute>
        ),
      },
      { path: 'notifications', element: <NotificationsPage /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]);
