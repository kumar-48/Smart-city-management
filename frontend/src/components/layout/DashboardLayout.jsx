import { useState, useEffect, useRef } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  FileWarning,
  PlusCircle,
  Building2,
  ShieldCheck,
  Users,
  Wrench,
  Megaphone,
  BarChart3,
  MessageSquareHeart,
  UserCircle,
  LogOut,
  Menu,
  X,
  Bell,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { announcementApi } from '../../api/services';
import { BrandLogo } from '../common/BrandLogo';
import { ROLE_LABELS } from '../../utils/constants';
import { formatDate, getInitials } from '../../utils/formatters';

const NAV_BY_ROLE = {
  ADMIN: [
    { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
    { label: 'Complaints', to: '/complaints', icon: FileWarning },
    { label: 'Departments', to: '/admin/departments', icon: Building2 },
    { label: 'Officers', to: '/admin/officers', icon: ShieldCheck },
    { label: 'Citizens', to: '/admin/citizens', icon: Users },
    { label: 'Service Requests', to: '/services', icon: Wrench },
    { label: 'Announcements', to: '/announcements', icon: Megaphone },
    { label: 'Analytics & Reports', to: '/admin/analytics', icon: BarChart3 },
    { label: 'Feedback', to: '/feedback', icon: MessageSquareHeart },
  ],
  DEPARTMENT_OFFICER: [
    { label: 'Dashboard', to: '/officer', icon: LayoutDashboard, end: true },
    { label: 'Assigned Complaints', to: '/complaints', icon: FileWarning },
    { label: 'Service Requests', to: '/services', icon: Wrench },
    { label: 'Announcements', to: '/announcements', icon: Megaphone },
    { label: 'Reports', to: '/admin/analytics', icon: BarChart3 },
    { label: 'Feedback', to: '/feedback', icon: MessageSquareHeart },
  ],
  CITIZEN: [
    { label: 'Dashboard', to: '/citizen', icon: LayoutDashboard, end: true },
    { label: 'Report Problem', to: '/citizen/report', icon: PlusCircle },
    { label: 'My Complaints', to: '/complaints', icon: FileWarning },
    { label: 'Service Requests', to: '/services', icon: Wrench },
    { label: 'Announcements', to: '/announcements', icon: Megaphone },
    { label: 'Feedback', to: '/feedback', icon: MessageSquareHeart },
  ],
};

export function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const navItems = NAV_BY_ROLE[user?.role] || NAV_BY_ROLE.CITIZEN;

  useEffect(() => {
    announcementApi
      .getAll({ activeOnly: true, page: 0, size: 4 })
      .then((res) => setNotifications(res.content || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const renderNav = (onSelect) => (
    <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onSelect}
            title={collapsed ? item.label : undefined}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                isActive
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              } ${collapsed ? 'justify-center' : ''}`
            }
          >
            <Icon className="h-5 w-5 shrink-0" />
            {!collapsed && <span className="truncate">{item.label}</span>}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 bg-navy-900 border-r border-white/10 transition-all duration-200 ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        <div className={`flex h-16 items-center border-b border-white/10 px-4 ${collapsed ? 'justify-center' : 'justify-between'}`}>
          <Link to="/">
            <BrandLogo dark collapsed={collapsed} />
          </Link>
        </div>

        {renderNav()}

        <div className="border-t border-white/10 p-3">
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <><ChevronLeft className="h-4 w-4" /> Collapse Sidebar</>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-navy-950/60" onClick={() => setMobileOpen(false)} />
          <aside className="fixed inset-y-0 left-0 flex w-64 flex-col bg-navy-900 shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
              <Link to="/" onClick={() => setMobileOpen(false)}>
                <BrandLogo dark />
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNav(() => setMobileOpen(false))}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className={`flex min-w-0 flex-1 flex-col transition-all duration-200 ${collapsed ? 'lg:pl-[76px]' : 'lg:pl-64'}`}>
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:block">
              <span className="inline-flex items-center rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700 ring-1 ring-inset ring-brand-200/70">
                {ROLE_LABELS[user?.role] || user?.role} Portal
              </span>
              {user?.departmentName && (
                <span className="ml-2 text-xs font-medium text-slate-500">
                  {user.departmentName}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                className="relative rounded-xl p-2 text-slate-600 transition hover:bg-slate-100"
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5" />
                {notifications.length > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-brand-600 ring-2 ring-white" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                    <p className="text-sm font-semibold text-navy-900">City Alerts</p>
                    <Link
                      to="/announcements"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs font-semibold text-brand-600 hover:text-brand-700"
                    >
                      View all
                    </Link>
                  </div>
                  <div className="max-h-72 divide-y divide-slate-100 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="px-4 py-6 text-center text-xs text-slate-500">No active announcements</p>
                    ) : (
                      notifications.map((n) => (
                        <Link
                          key={n.id}
                          to="/announcements"
                          onClick={() => setNotifOpen(false)}
                          className="block px-4 py-3 transition hover:bg-slate-50"
                        >
                          <p className="line-clamp-1 text-xs font-semibold text-navy-900">{n.title}</p>
                          <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">{n.content}</p>
                          <p className="mt-1 text-[11px] text-slate-400">{formatDate(n.createdAt)}</p>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((o) => !o)}
                className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 transition hover:bg-slate-50"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-900 text-xs font-bold text-white">
                  {getInitials(user?.fullName)}
                </div>
                <div className="hidden text-left md:block">
                  <p className="text-xs font-semibold leading-tight text-navy-900">{user?.fullName}</p>
                  <p className="text-[11px] leading-tight text-slate-500">{user?.email}</p>
                </div>
                <ChevronDown className="h-4 w-4 text-slate-400" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-slate-200 bg-white py-1.5 shadow-xl">
                  <div className="border-b border-slate-100 px-4 py-2.5 md:hidden">
                    <p className="text-sm font-semibold text-navy-900">{user?.fullName}</p>
                    <p className="truncate text-xs text-slate-500">{user?.email}</p>
                  </div>
                  <Link
                    to="/profile"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <UserCircle className="h-4 w-4 text-slate-400" />
                    My Profile
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 px-4 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
