import { NavLink } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useNotifications } from '../hooks/useNotifications';
import {
  HiOutlineHome, HiOutlineUsers, HiOutlineDocumentText,
  HiOutlineTruck, HiOutlineChartBar, HiOutlineCog, HiOutlineClipboardList,
  HiOutlineBell, HiOutlineUser,
} from 'react-icons/hi';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: HiOutlineHome, roles: ['admin'] },
  { to: '/mon-espace', label: 'Mon espace', icon: HiOutlineUser, roles: ['client'] },
  { to: '/clients', label: 'Clients', icon: HiOutlineUsers, roles: ['admin', 'employe'] },
  { to: '/factures', label: 'Factures', icon: HiOutlineDocumentText, roles: ['admin', 'employe', 'client'] },
  { to: '/livraisons', label: 'Livraisons', icon: HiOutlineClipboardList, roles: ['admin', 'employe', 'logistique', 'client'] },
  { to: '/camions', label: 'Camions', icon: HiOutlineTruck, roles: ['admin', 'logistique'] },
  { to: '/ventes', label: 'Ventes', icon: HiOutlineChartBar, roles: ['admin', 'employe'] },
  { to: '/notifications', label: 'Notifications', icon: HiOutlineBell, roles: ['admin', 'employe', 'logistique', 'client'], showBadge: true },
  { to: '/utilisateurs', label: 'Utilisateurs', icon: HiOutlineCog, roles: ['admin'] },
];

export default function Sidebar({ open, onClose }) {
  const { user } = useAuth();
  const { unreadCount } = useNotifications();

  const filtered = navItems.filter((item) => item.roles.includes(user?.role));

  return (
    <>
      {open && <div className="fixed inset-0 bg-black/50 z-20 lg:hidden" onClick={onClose} />}
      <aside className={`fixed inset-y-0 left-0 z-30 w-64 h-screen bg-gray-900 text-white transform transition-transform lg:translate-x-0 overflow-y-auto ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="h-16 flex items-center px-6 border-b border-gray-700">
          <h1 className="text-xl font-bold text-amber-400">Sebri Group</h1>
        </div>
        <nav className="mt-4 px-3 space-y-1">
          {filtered.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? 'bg-amber-600 text-white' : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }`
              }
            >
              <span className="flex items-center gap-3">
                <item.icon className="w-5 h-5" />
                {item.label}
              </span>
              {item.showBadge && unreadCount > 0 && (
                <span className="min-w-[1.25rem] h-5 px-1.5 flex items-center justify-center text-[10px] font-semibold bg-red-500 text-white rounded-full">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
