import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, PlusCircle, Eye, Trash2, Filter } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../context/AuthContext';
import { complaintApi, departmentApi } from '../../api/services';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge, PriorityBadge } from '../../components/common/Badges';
import { Pagination } from '../../components/common/Pagination';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { COMPLAINT_CATEGORIES, COMPLAINT_STATUSES } from '../../utils/constants';
import { formatDate, formatEnum, getApiErrorMessage } from '../../utils/formatters';

export function ComplaintsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [page, setPage] = useState(0);
  const [meta, setMeta] = useState({ totalPages: 0, totalElements: 0, size: 10 });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [trackCode, setTrackCode] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        size: 10,
        search: search || undefined,
        status: statusFilter || undefined,
        category: categoryFilter || undefined,
        departmentId: departmentFilter || undefined,
      };
      const res = await complaintApi.getAll(params);
      setItems(res.content || []);
      setMeta({ totalPages: res.totalPages, totalElements: res.totalElements, size: res.size });
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load complaints'));
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, categoryFilter, departmentFilter]);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      departmentApi.getAll().then(setDepartments).catch(() => {});
    }
  }, [user]);

  const handleTrack = async (e) => {
    e.preventDefault();
    if (!trackCode.trim()) return;
    try {
      const found = await complaintApi.track(trackCode.trim());
      navigate(`/complaints/${found.id}`);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Tracking ID not found or access denied'));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await complaintApi.remove(deleteTarget.id);
      toast.success('Complaint removed');
      setDeleteTarget(null);
      fetchComplaints();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not delete complaint'));
    } finally {
      setDeleting(false);
    }
  };

  const title =
    user?.role === 'ADMIN'
      ? 'All Civic Complaints'
      : user?.role === 'DEPARTMENT_OFFICER'
      ? 'Assigned Department Complaints'
      : 'My Complaints';

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        description="Search, filter, track, and manage municipal complaints with full audit history."
        actions={
          (user?.role === 'CITIZEN' || user?.role === 'ADMIN') && (
            <Link to="/citizen/report" className="btn-primary">
              <PlusCircle className="h-4 w-4" />
              Report a Problem
            </Link>
          )
        }
      />

      {/* Quick Track + Filters */}
      <div className="card p-4 space-y-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search title, ID, location..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
              className="input-field pl-10"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(0);
            }}
            className="input-field md:col-span-2"
          >
            <option value="">All Statuses</option>
            {COMPLAINT_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(0);
            }}
            className="input-field md:col-span-3"
          >
            <option value="">All Categories</option>
            {COMPLAINT_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>

          {user?.role === 'ADMIN' ? (
            <select
              value={departmentFilter}
              onChange={(e) => {
                setDepartmentFilter(e.target.value);
                setPage(0);
              }}
              className="input-field md:col-span-3"
            >
              <option value="">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          ) : (
            <form onSubmit={handleTrack} className="flex gap-2 md:col-span-3">
              <input
                type="text"
                placeholder="Track ID (CMP-...)"
                value={trackCode}
                onChange={(e) => setTrackCode(e.target.value)}
                className="input-field font-mono text-xs"
              />
              <button type="submit" className="btn-secondary shrink-0 px-3">
                Track
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <LoadingSpinner label="Fetching complaints..." />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Filter}
          title="No complaints match your filters"
          description="Try clearing your search criteria or submit a new complaint."
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Tracking ID</th>
                  <th className="px-5 py-3.5">Complaint Details</th>
                  <th className="px-5 py-3.5">Department / Officer</th>
                  <th className="px-5 py-3.5">Priority</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((c) => {
                  const canDelete =
                    user?.role === 'ADMIN' ||
                    (user?.role === 'CITIZEN' && c.status === 'SUBMITTED');
                  return (
                    <tr key={c.id} className="transition hover:bg-slate-50/80">
                      <td className="whitespace-nowrap px-5 py-4">
                        <Link to={`/complaints/${c.id}`} className="font-mono text-xs font-semibold text-brand-600 hover:underline">
                          {c.trackingId}
                        </Link>
                      </td>
                      <td className="max-w-xs px-5 py-4">
                        <Link to={`/complaints/${c.id}`} className="font-semibold text-navy-900 hover:text-brand-600">
                          {c.title}
                        </Link>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {formatEnum(c.category)} · {c.location}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-xs font-medium text-slate-800">{c.departmentName || 'Unassigned'}</p>
                        <p className="text-xs text-slate-500">{c.assignedOfficerName || 'Pending officer'}</p>
                      </td>
                      <td className="px-5 py-4"><PriorityBadge priority={c.priority} /></td>
                      <td className="px-5 py-4"><StatusBadge status={c.status} /></td>
                      <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500">{formatDate(c.createdAt)}</td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            to={`/complaints/${c.id}`}
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-brand-600"
                            title="View details"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(c)}
                              className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                              title="Delete complaint"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination
            page={page}
            totalPages={meta.totalPages}
            totalElements={meta.totalElements}
            size={meta.size}
            onPageChange={setPage}
          />
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Complaint"
        description={`Are you sure you want to permanently remove complaint ${deleteTarget?.trackingId}?`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
