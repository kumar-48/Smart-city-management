import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PlusCircle,
  FileWarning,
  Clock,
  CheckCircle2,
  Wrench,
  Megaphone,
  ArrowRight,
  Search,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../context/AuthContext';
import { announcementApi, complaintApi } from '../../api/services';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge, PriorityBadge } from '../../components/common/Badges';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { formatDate, formatEnum, getApiErrorMessage } from '../../utils/formatters';

export function CitizenDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      complaintApi.getMyStats(),
      announcementApi.getAll({ activeOnly: true, page: 0, size: 3 }),
    ])
      .then(([s, a]) => {
        setStats(s);
        setAnnouncements(a.content || []);
      })
      .catch((err) => toast.error(getApiErrorMessage(err, 'Failed to load dashboard')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading your citizen portal..." />;

  const quickActions = [
    { label: 'Report a Problem', desc: 'Submit issue with photo', to: '/citizen/report', icon: PlusCircle, style: 'bg-brand-600 text-white hover:bg-brand-700' },
    { label: 'Track Complaints', desc: 'Check live status updates', to: '/complaints', icon: Search, style: 'bg-white text-navy-900 border border-slate-200 hover:border-brand-300' },
    { label: 'Request Services', desc: 'Water, power & waste', to: '/services', icon: Wrench, style: 'bg-white text-navy-900 border border-slate-200 hover:border-brand-300' },
    { label: 'View Announcements', desc: 'Latest city advisories', to: '/announcements', icon: Megaphone, style: 'bg-white text-navy-900 border border-slate-200 hover:border-brand-300' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-navy-900 p-6 text-white shadow-card sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-blue-300">Citizen Portal</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
          Welcome back, {user?.fullName}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
          Report neighborhood issues, track resolution progress in real time, and stay updated with official city announcements.
        </p>
      </div>

      {/* Quick Action Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {quickActions.map((act) => {
          const Icon = act.icon;
          return (
            <Link
              key={act.to}
              to={act.to}
              className={`group flex items-center justify-between rounded-2xl p-4 shadow-sm transition-all ${act.style}`}
            >
              <div className="flex items-center gap-3">
                <Icon className="h-5 w-5 shrink-0" />
                <div>
                  <p className="text-sm font-semibold">{act.label}</p>
                  <p className={`text-xs ${act.to === '/citizen/report' ? 'text-blue-100' : 'text-slate-500'}`}>
                    {act.desc}
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          );
        })}
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Submitted" value={stats?.total ?? 0} subtitle="All reported complaints" icon={FileWarning} accent="blue" />
        <StatCard title="Pending Review" value={stats?.pending ?? 0} subtitle="Submitted or assigned" icon={Clock} accent="amber" />
        <StatCard title="In Progress" value={stats?.inProgress ?? 0} subtitle="Officers actively working" icon={Wrench} accent="indigo" />
        <StatCard title="Resolved" value={stats?.resolved ?? 0} subtitle="Completed issues" icon={CheckCircle2} accent="emerald" />
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        {/* Recent Complaints */}
        <div className="card overflow-hidden xl:col-span-8">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <h2 className="text-base font-bold text-navy-900">Recent Complaint Activity</h2>
            <Link to="/complaints" className="text-xs font-semibold text-brand-600 hover:text-brand-700">
              View all →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-6 py-3">Tracking ID</th>
                  <th className="px-6 py-3">Issue</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Submitted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(stats?.recentComplaints || []).map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/80">
                    <td className="px-6 py-3.5">
                      <Link to={`/complaints/${c.id}`} className="font-mono text-xs font-semibold text-brand-600 hover:underline">
                        {c.trackingId}
                      </Link>
                    </td>
                    <td className="px-6 py-3.5">
                      <Link to={`/complaints/${c.id}`} className="font-medium text-navy-900 hover:text-brand-600">
                        {c.title}
                      </Link>
                      <p className="text-xs text-slate-500">{formatEnum(c.category)} · {c.location}</p>
                    </td>
                    <td className="px-6 py-3.5"><StatusBadge status={c.status} /></td>
                    <td className="whitespace-nowrap px-6 py-3.5 text-xs text-slate-500">{formatDate(c.createdAt)}</td>
                  </tr>
                ))}
                {(!stats?.recentComplaints || stats.recentComplaints.length === 0) && (
                  <tr>
                    <td colSpan={4} className="px-6 py-10 text-center text-sm text-slate-400">
                      You have not submitted any complaints yet. Click &ldquo;Report a Problem&rdquo; to begin.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* City Announcements */}
        <div className="card p-6 xl:col-span-4">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-navy-900">City Announcements</h2>
            <Link to="/announcements" className="text-xs font-semibold text-brand-600 hover:text-brand-700">
              See all
            </Link>
          </div>
          <div className="space-y-3.5">
            {announcements.length === 0 ? (
              <p className="text-sm text-slate-400">No active announcements.</p>
            ) : (
              announcements.map((a) => (
                <div key={a.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <PriorityBadge priority={a.priority} />
                    <span className="text-[11px] text-slate-400">{formatDate(a.createdAt)}</span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-navy-900">{a.title}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-600">{a.content}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
