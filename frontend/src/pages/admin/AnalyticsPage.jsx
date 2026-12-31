import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { analyticsApi } from '../../api/services';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { BarChart3, CheckCircle2, Building2, TrendingUp } from 'lucide-react';
import { getApiErrorMessage } from '../../utils/formatters';

const COLORS = ['#2563eb', '#0ea5e9', '#10b981', '#f59e0b', '#6366f1', '#ec4899', '#64748b'];

export function AnalyticsPage() {
  const [complaintStats, setComplaintStats] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([analyticsApi.getComplaints(), analyticsApi.getDepartments()])
      .then(([c, d]) => {
        setComplaintStats(c);
        setDepartments(d);
      })
      .catch((err) => toast.error(getApiErrorMessage(err, 'Failed to load analytics')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Generating analytical reports..." />;
  if (!complaintStats) return null;

  const avgDeptRate =
    departments.length > 0
      ? (departments.reduce((acc, d) => acc + d.resolutionRate, 0) / departments.length).toFixed(1)
      : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Analytics"
        description="Live database metrics across complaints, priorities, monthly volumes, and department resolution SLAs."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Complaints" value={complaintStats.total} icon={BarChart3} accent="blue" />
        <StatCard title="Overall Resolution Rate" value={`${complaintStats.resolutionRate}%`} icon={CheckCircle2} accent="emerald" />
        <StatCard title="Departments Tracked" value={departments.length} icon={Building2} accent="indigo" />
        <StatCard title="Avg Dept Resolution" value={`${avgDeptRate}%`} icon={TrendingUp} accent="amber" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="text-base font-bold text-navy-900">Monthly Volume (Submitted vs Resolved)</h2>
          <p className="mb-4 text-xs text-slate-500">Last 6 months trend from MySQL records</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={complaintStats.monthlyTrends} margin={{ left: -16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, borderColor: '#e2e8f0', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="submitted" name="Submitted" fill="#2563eb" radius={[6, 6, 0, 0]} />
                <Bar dataKey="resolved" name="Resolved" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-base font-bold text-navy-900">Category Distribution</h2>
          <p className="mb-4 text-xs text-slate-500">Proportion of complaints by civic category</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={complaintStats.byCategory} dataKey="value" nameKey="name" cx="50%" cy="46%" outerRadius={95} label>
                  {complaintStats.byCategory.map((e, i) => (
                    <Cell key={e.name} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, borderColor: '#e2e8f0', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-base font-bold text-navy-900">Status Breakdown</h2>
          <p className="mb-4 text-xs text-slate-500">Current distribution across workflow stages</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={complaintStats.byStatus} margin={{ left: -16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, borderColor: '#e2e8f0', fontSize: 12 }} />
                <Bar dataKey="value" name="Complaints" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-base font-bold text-navy-900">Priority Breakdown</h2>
          <p className="mb-4 text-xs text-slate-500">Urgency classification of submitted complaints</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={complaintStats.byPriority} margin={{ left: -16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, borderColor: '#e2e8f0', fontSize: 12 }} />
                <Bar dataKey="value" name="Complaints" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Department Performance Bar Chart */}
      <div className="card p-6">
        <h2 className="text-base font-bold text-navy-900">Department Workload & Resolution</h2>
        <p className="mb-4 text-xs text-slate-500">Total vs. pending vs. resolved complaints per department</p>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={departments} margin={{ left: -16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="code" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, borderColor: '#e2e8f0', fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="pendingComplaints" name="Pending" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              <Bar dataKey="inProgressComplaints" name="In Progress" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              <Bar dataKey="resolvedComplaints" name="Resolved" fill="#10b981" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
