import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileWarning, Clock, Wrench, CheckCircle2, ArrowRight, BarChart3 } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../context/AuthContext';
import { analyticsApi, complaintApi } from '../../api/services';
import { StatCard } from '../../components/common/StatCard';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge, PriorityBadge } from '../../components/common/Badges';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { formatDate, formatEnum, getApiErrorMessage } from '../../utils/formatters';

export function OfficerDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [deptStats, setDeptStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([complaintApi.getMyStats(), analyticsApi.getDepartments()])
      .then(([personal, depts]) => {
        setStats(personal);
        if (user?.departmentId) {
          setDeptStats(depts.find((d) => d.id === user.departmentId) || null);
        }
      })
      .catch((err) => toast.error(getApiErrorMessage(err, 'Failed to load officer dashboard')))
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) return <LoadingSpinner label="Loading assigned tasks..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Officer Workspace — ${user?.fullName}`}
        description={user?.departmentName ? `${user.departmentName} Department` : 'Manage assigned civic complaints and field resolutions.'}
        actions={
          <>
            <Link to="/admin/analytics" className="btn-secondary">
              <BarChart3 className="h-4 w-4" />
              Department Reports
            </Link>
            <Link to="/complaints" className="btn-primary">
              Open Assigned Queue
              <ArrowRight className="h-4 w-4" />
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Assigned to You" value={stats?.total ?? 0} subtitle="Total active & past cases" icon={FileWarning} accent="blue" />
        <StatCard title="Awaiting Action" value={stats?.pending ?? 0} subtitle="Newly assigned complaints" icon={Clock} accent="amber" />
        <StatCard title="In Progress" value={stats?.inProgress ?? 0} subtitle="Field work underway" icon={Wrench} accent="indigo" />
        <StatCard title="Resolved by You" value={stats?.resolved ?? 0} subtitle="Completed cases" icon={CheckCircle2} accent="emerald" />
      </div>

      {deptStats && (
        <div className="card p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">Department Benchmark</p>
              <h2 className="mt-1 text-lg font-bold text-navy-900">{deptStats.name}</h2>
              <p className="text-xs text-slate-500">
                {deptStats.officerCount} active officer(s) · {deptStats.totalComplaints} total complaints handled
              </p>
            </div>
            <div className="flex items-center gap-6">
              <div>
                <p className="text-xs text-slate-500">Pending</p>
                <p className="text-xl font-bold text-amber-600">{deptStats.pendingComplaints}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">In Progress</p>
                <p className="text-xl font-bold text-blue-600">{deptStats.inProgressComplaints}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Resolution Rate</p>
                <p className="text-xl font-bold text-emerald-600">{deptStats.resolutionRate}%</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-base font-bold text-navy-900">Your Recent Assigned Complaints</h2>
          <Link to="/complaints" className="text-xs font-semibold text-brand-600 hover:text-brand-700">
            View full queue →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-6 py-3">Tracking ID</th>
                <th className="px-6 py-3">Complaint</th>
                <th className="px-6 py-3">Priority</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Submitted</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(stats?.recentComplaints || []).map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/80">
                  <td className="px-6 py-3.5 font-mono text-xs font-semibold text-brand-600">{c.trackingId}</td>
                  <td className="px-6 py-3.5">
                    <p className="font-medium text-navy-900">{c.title}</p>
                    <p className="text-xs text-slate-500">{formatEnum(c.category)} · {c.location}</p>
                  </td>
                  <td className="px-6 py-3.5"><PriorityBadge priority={c.priority} /></td>
                  <td className="px-6 py-3.5"><StatusBadge status={c.status} /></td>
                  <td className="whitespace-nowrap px-6 py-3.5 text-xs text-slate-500">{formatDate(c.createdAt)}</td>
                  <td className="px-6 py-3.5 text-right">
                    <Link to={`/complaints/${c.id}`} className="btn-secondary px-3 py-1.5 text-xs">
                      Update
                    </Link>
                  </td>
                </tr>
              ))}
              {(!stats?.recentComplaints || stats.recentComplaints.length === 0) && (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-sm text-slate-400">
                    No complaints are currently assigned to you.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
