import { useAuth } from '../hooks/useAuth';
import { roleLabels } from '../utils/formatters';
import { HiOutlineMenu, HiOutlineLogout } from 'react-icons/hi';
import NotificationBell from './NotificationBell';

export default function Header({ onMenuClick }) {
  const { user, logout } = useAuth();

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:px-6">
      <button onClick={onMenuClick} className="lg:hidden p-2 rounded-lg hover:bg-gray-100">
        <HiOutlineMenu className="w-6 h-6" />
      </button>
      <div className="flex-1" />
      <div className="flex items-center gap-3">
        <NotificationBell />
        <div className="text-right">
          <p className="text-sm font-medium text-gray-900">{user?.nom}</p>
          <p className="text-xs text-gray-500">{roleLabels[user?.role]}</p>
        </div>
        <button
          onClick={logout}
          className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          title="Deconnexion"
        >
          <HiOutlineLogout className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}
