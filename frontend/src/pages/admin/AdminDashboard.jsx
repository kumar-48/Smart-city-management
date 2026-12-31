import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  FileWarning,
  Clock,
  CheckCircle2,
  ShieldCheck,
  TrendingUp,
  ArrowRight,
  Building2,
  Activity,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { analyticsApi } from '../../api/services';
import { StatCard } from '../../components/common/StatCard';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge, PriorityBadge } from '../../components/common/Badges';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { formatDate, formatDateTime, formatEnum, getApiErrorMessage } from '../../utils/formatters';
import { toast } from 'sonner';

const CHART_COLORS = ['#2563eb', '#0ea5e9', '#10b981', '#f59e0b', '#6366f1', '#ec4899', '#64748b'];

export function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsApi
      .getDashboard()
      .then(setData)
      .catch((err) => toast.error(getApiErrorMessage(err, 'Failed to load dashboard statistics')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading city analytics..." />;
  if (!data) return null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="City Administration Dashboard"
        description="Real-time overview of civic complaints, department performance, and municipal operations."
        actions={
          <>
            <Link to="/admin/departments" className="btn-secondary">
              <Building2 className="h-4 w-4" />
              Departments
            </Link>
            <Link to="/complaints" className="btn-primary">
              Manage Complaints
              <ArrowRight className="h-4 w-4" />
            </Link>
          </>
        }
      />

      {/* Primary KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Registered Citizens"
          value={data.totalCitizens}
          subtitle={`${data.activeAnnouncements} active announcements`}
          icon={Users}
          accent="blue"
        />
        <StatCard
          title="Total Complaints"
          value={data.totalComplaints}
          subtitle={`${data.inProgressComplaints} currently in progress`}
          icon={FileWarning}
          accent="indigo"
        />
        <StatCard
          title="Pending Complaints"
          value={data.pendingComplaints}
          subtitle={`${data.pendingServiceRequests} pending service requests`}
          icon={Clock}
          accent="amber"
        />
        <StatCard
          title="Resolved Complaints"
          value={data.resolvedComplaints}
          trend={`${data.resolutionRate}% rate`}
          subtitle="Completed resolutions"
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Active Officers"
          value={data.activeOfficers}
          subtitle={`Across ${data.totalDepartments} departments`}
          icon={ShieldCheck}
          accent="slate"
        />
        <StatCard
          title="Citizen Satisfaction"
          value={data.averageRating > 0 ? `${data.averageRating} / 5` : '—'}
          subtitle="Average feedback rating"
          icon={TrendingUp}
          accent="emerald"
        />
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-navy-900">Monthly Complaint Trends</h2>
              <p className="text-xs text-slate-500">Submitted vs. resolved complaints over the last 6 months</p>
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.monthlyTrends} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="submittedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="resolvedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, borderColor: '#e2e8f0', fontSize: 12 }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area type="monotone" dataKey="submitted" name="Submitted" stroke="#2563eb" strokeWidth={2.5} fill="url(#submittedGrad)" />
                <Area type="monotone" dataKey="resolved" name="Resolved" stroke="#10b981" strokeWidth={2.5} fill="url(#resolvedGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6 lg:col-span-5">
          <div className="mb-4">
            <h2 className="text-base font-bold text-navy-900">Complaints by Category</h2>
            <p className="text-xs text-slate-500">Distribution across civic sectors</p>
          </div>
          {data.complaintsByCategory.length === 0 ? (
            <div className="flex h-72 items-center justify-center text-sm text-slate-400">No complaint data yet</div>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.complaintsByCategory}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="46%"
                    innerRadius={58}
                    outerRadius={92}
                    paddingAngle={3}
                  >
                    {data.complaintsByCategory.map((entry, idx) => (
                      <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, borderColor: '#e2e8f0', fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Recent Complaints + Recent Activity */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="card overflow-hidden xl:col-span-8">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <div>
              <h2 className="text-base font-bold text-navy-900">Recent Complaints</h2>
              <p className="text-xs text-slate-500">Latest civic issues submitted to the platform</p>
            </div>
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
                  <th className="px-6 py-3">Priority</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.recentComplaints.map((c) => (
                  <tr key={c.id} className="transition hover:bg-slate-50/80">
                    <td className="px-6 py-3.5">
                      <Link to={`/complaints/${c.id}`} className="font-mono text-xs font-semibold text-brand-600 hover:underline">
                        {c.trackingId}
                      </Link>
                    </td>
                    <td className="px-6 py-3.5">
                      <Link to={`/complaints/${c.id}`} className="font-medium text-navy-900 hover:text-brand-600">
                        {c.title}
                      </Link>
                      <p className="text-xs text-slate-500">{formatEnum(c.category)} · {c.citizenName}</p>
                    </td>
                    <td className="px-6 py-3.5"><PriorityBadge priority={c.priority} /></td>
                    <td className="px-6 py-3.5"><StatusBadge status={c.status} /></td>
                    <td className="whitespace-nowrap px-6 py-3.5 text-xs text-slate-500">{formatDate(c.createdAt)}</td>
                  </tr>
                ))}
                {data.recentComplaints.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-10 text-center text-sm text-slate-400">
                      No complaints submitted yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card p-6 xl:col-span-4">
          <div className="mb-4 flex items-center gap-2">
            <Activity className="h-5 w-5 text-brand-600" />
            <h2 className="text-base font-bold text-navy-900">Recent Activity</h2>
          </div>
          <div className="space-y-4">
            {data.recentActivity.length === 0 ? (
              <p className="text-sm text-slate-400">No recent updates logged.</p>
            ) : (
              data.recentActivity.map((item) => (
                <div key={item.id} className="relative flex gap-3 pb-3 border-b border-slate-100 last:border-0 last:pb-0">
                  <div className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-brand-500 ring-4 ring-brand-50" />
                  <div className="min-w-0">
                    <Link to={`/complaints/${item.complaintId}`} className="text-xs font-semibold text-navy-900 hover:text-brand-600">
                      {item.trackingId} · {formatEnum(item.status)}
                    </Link>
                    <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">{item.comment}</p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {item.actorName} · {formatDateTime(item.timestamp)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Department Performance Table */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-base font-bold text-navy-900">Department Performance</h2>
            <p className="text-xs text-slate-500">Resolution rates and workload breakdown across city departments</p>
          </div>
          <Link to="/admin/analytics" className="text-xs font-semibold text-brand-600 hover:text-brand-700">
            Full report →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-6 py-3">Department</th>
                <th className="px-6 py-3">Officers</th>
                <th className="px-6 py-3">Total</th>
                <th className="px-6 py-3">Pending</th>
                <th className="px-6 py-3">Resolved</th>
                <th className="px-6 py-3">Resolution Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.departmentPerformance.map((d) => (
                <tr key={d.id} className="hover:bg-slate-50/80">
                  <td className="px-6 py-3.5">
                    <span className="font-semibold text-navy-900">{d.name}</span>
                    <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-600">
                      {d.code}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-slate-600">{d.officerCount}</td>
                  <td className="px-6 py-3.5 font-medium text-navy-900">{d.totalComplaints}</td>
                  <td className="px-6 py-3.5 text-amber-600 font-medium">{d.pendingComplaints}</td>
                  <td className="px-6 py-3.5 text-emerald-600 font-medium">{d.resolvedComplaints}</td>
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full rounded-full bg-brand-600"
                          style={{ width: `${Math.min(d.resolutionRate, 100)}%` }}
                        />
                      </div>
                      <span className="text-xs font-semibold text-slate-700">{d.resolutionRate}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
