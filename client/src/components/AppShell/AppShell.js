import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuthStore } from '../../store/authStore';
import api from '../../services/api';
import { getSocket } from '../../services/socket';
import {
  LayoutDashboard,
  Workflow,
  Sparkles,
  PlayCircle,
  Plug,
  Settings,
  Bell,
  LogOut,
  User as UserIcon,
  X,
  CheckCircle2,
  AlertTriangle,
  Info
} from 'lucide-react';

export default function AppShell({ children }) {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [notifications, setNotifications] = useState([]);
  const [showDrawer, setShowDrawer] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      if (res.data.success) {
        setNotifications(res.data.data);
        setUnreadCount(res.data.data.filter(n => !n.isRead).length);
      }
    } catch (e) {
      console.warn('Notifications fetch error:', e.message);
    }
  };

  useEffect(() => {
    fetchNotifications();

    const socket = getSocket();
    if (socket && user) {
      socket.on('global_notification', (newNotif) => {
        setNotifications(prev => [newNotif, ...prev]);
        setUnreadCount(c => c + 1);
      });
    }

    return () => {
      if (socket) socket.off('global_notification');
    };
  }, [user]);

  const markAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
      setUnreadCount(c => Math.max(0, c - 1));
    } catch (e) {}
  };

  const navItems = [
    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { label: 'Workflows', href: '/workflows', icon: Workflow },
    { label: 'AI Builder', href: '/workflows/builder', icon: Sparkles },
    { label: 'Executions', href: '/executions', icon: PlayCircle },
    { label: 'Integrations', href: '/integrations', icon: Plug },
    { label: 'Settings', href: '/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Top Header */}
      <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-lg bg-sky-600 flex items-center justify-center text-white font-bold text-lg shadow-sm">
            V
          </div>
          <div>
            <span className="font-bold text-slate-900 text-lg tracking-tight">Vespera_AI</span>
            <span className="ml-2 text-xs px-2 py-0.5 bg-sky-50 text-sky-700 font-medium rounded-full border border-sky-200">Operator Console</span>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          {/* Notifications Button */}
          <button
            onClick={() => setShowDrawer(true)}
            className="relative p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {/* User Profile */}
          <div className="flex items-center space-x-3 pl-3 border-l border-slate-200">
            <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-700 font-semibold text-sm">
              {user?.name ? user.name[0].toUpperCase() : 'O'}
            </div>
            <div className="hidden md:block text-left text-xs">
              <p className="font-semibold text-slate-800">{user?.name || 'Operator'}</p>
              <p className="text-slate-500 capitalize">{user?.role || 'operator'}</p>
            </div>
            <button
              onClick={logout}
              title="Logout"
              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Navigation Sidebar */}
        <aside className="w-64 bg-white border-r border-slate-200 p-4 hidden md:flex flex-col justify-between">
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = router.pathname === item.href || (item.href !== '/dashboard' && router.pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-sky-50 text-sky-700 border border-sky-200 shadow-xs'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-sky-600' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-500">
            <p className="font-semibold text-slate-700 mb-1">Vespera_AI Status</p>
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Multi-Agent Engine Online</span>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 p-6 overflow-x-hidden">
          {children}
        </main>
      </div>

      {/* Notifications Drawer */}
      {showDrawer && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/30 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-md bg-white shadow-2xl h-full flex flex-col">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center space-x-2">
                <Bell className="w-5 h-5 text-sky-600" />
                <h3 className="font-semibold text-slate-900">Execution Notifications</h3>
              </div>
              <button
                onClick={() => setShowDrawer(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {notifications.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-sm">
                  No notifications recorded yet.
                </div>
              ) : (
                notifications.map((n, index) => (
                  <div
                    key={n._id || `${n.createdAt || 'notification'}-${index}`}
                    onClick={() => markAsRead(n._id)}
                    className={`p-3 rounded-lg border text-sm cursor-pointer transition-all ${
                      n.isRead ? 'bg-white border-slate-200 opacity-75' : 'bg-sky-50/50 border-sky-200 shadow-xs'
                    }`}
                  >
                    <div className="flex items-start space-x-2.5">
                      {n.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />}
                      {n.type === 'failure' && <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />}
                      {n.type === 'info' && <Info className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />}
                      <div className="flex-1">
                        <p className="font-semibold text-slate-900 text-xs mb-0.5">{n.title}</p>
                        <p className="text-slate-600 text-xs leading-relaxed">{n.message}</p>
                        <span className="text-[10px] text-slate-400 mt-1 block">
                          {new Date(n.createdAt).toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

