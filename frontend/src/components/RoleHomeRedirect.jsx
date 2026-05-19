import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const HOME_BY_ROLE = {
  admin: '/dashboard',
  employe: '/factures',
  logistique: '/livraisons',
  client: '/mon-espace',
};

export default function RoleHomeRedirect() {
  const { user } = useAuth();
  const target = HOME_BY_ROLE[user?.role] || '/factures';
  return <Navigate to={target} replace />;
}
