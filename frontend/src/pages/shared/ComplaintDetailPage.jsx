import { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  User,
  Building2,
  ShieldCheck,
  Clock,
  CheckCircle2,
  Trash2,
  MessageSquareHeart,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { complaintApi, departmentApi, officerApi } from '../../api/services';
import { StatusBadge, PriorityBadge } from '../../components/common/Badges';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { COMPLAINT_STATUSES } from '../../utils/constants';
import { formatDateTime, formatEnum, getApiErrorMessage, getImageUrl } from '../../utils/formatters';

export function ComplaintDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [complaint, setComplaint] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [status, setStatus] = useState('IN_PROGRESS');
  const [departmentId, setDepartmentId] = useState('');
  const [officerId, setOfficerId] = useState('');
  const [comment, setComment] = useState('');
  const [updating, setUpdating] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await complaintApi.getById(id);
      setComplaint(data);
      setStatus(data.status);
      setDepartmentId(data.departmentId ? String(data.departmentId) : '');
      setOfficerId(data.assignedOfficerId ? String(data.assignedOfficerId) : '');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not load complaint details'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      departmentApi.getAll().then(setDepartments).catch(() => {});
      officerApi.getAll({ size: 100 }).then((r) => setOfficers(r.content || [])).catch(() => {});
    }
  }, [user]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      const updated = await complaintApi.updateStatus(id, {
        status,
        comment,
        departmentId: user.role === 'ADMIN' && departmentId ? Number(departmentId) : null,
        officerId: user.role === 'ADMIN' && officerId ? Number(officerId) : null,
      });
      setComplaint(updated);
      setComment('');
      toast.success('Complaint updated successfully');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update complaint'));
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await complaintApi.remove(id);
      toast.success('Complaint deleted');
      navigate('/complaints');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete complaint'));
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading complaint record..." />;
  if (!complaint) {
    return (
      <div className="card p-10 text-center">
        <p className="text-sm text-slate-600">Complaint not found.</p>
        <Link to="/complaints" className="btn-primary mt-4">Back to Complaints</Link>
      </div>
    );
  }

  const canManage =
    user?.role === 'ADMIN' ||
    (user?.role === 'DEPARTMENT_OFFICER' && complaint.assignedOfficerId === user?.officerId);
  const canDelete =
    user?.role === 'ADMIN' ||
    (user?.role === 'CITIZEN' && complaint.status === 'SUBMITTED');

  const filteredOfficers = departmentId
    ? officers.filter((o) => String(o.departmentId) === String(departmentId))
    : officers;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/complaints" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-brand-600">
          <ArrowLeft className="h-4 w-4" />
          Back to Complaints
        </Link>
        <div className="flex items-center gap-2">
          {user?.role === 'CITIZEN' && complaint.status === 'RESOLVED' && (
            <Link to={`/feedback?complaintId=${complaint.id}`} className="btn-secondary text-xs">
              <MessageSquareHeart className="h-4 w-4 text-brand-600" />
              Rate Resolution
            </Link>
          )}
          {canDelete && (
            <button type="button" onClick={() => setConfirmDelete(true)} className="btn-danger text-xs">
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Main Details */}
        <div className="space-y-6 lg:col-span-8">
          <div className="card p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="rounded-lg bg-slate-100 px-3 py-1 font-mono text-xs font-bold text-slate-700">
                {complaint.trackingId}
              </span>
              <div className="flex items-center gap-2">
                <PriorityBadge priority={complaint.priority} />
                <StatusBadge status={complaint.status} />
              </div>
            </div>

            <h1 className="mt-4 text-2xl font-bold text-navy-900">{complaint.title}</h1>
            <p className="mt-1 text-sm font-medium text-brand-600">{formatEnum(complaint.category)}</p>

            <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {complaint.description}
            </p>

            {complaint.imageUrl && (
              <div className="mt-6">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Attached Evidence</p>
                <a href={getImageUrl(complaint.imageUrl)} target="_blank" rel="noreferrer">
                  <img
                    src={getImageUrl(complaint.imageUrl)}
                    alt="Complaint evidence"
                    className="max-h-80 rounded-xl border border-slate-200 object-cover shadow-sm transition hover:opacity-95"
                  />
                </a>
              </div>
            )}

            {complaint.resolutionComment && (
              <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">Latest Official Note</p>
                <p className="mt-1 text-sm text-emerald-900">{complaint.resolutionComment}</p>
              </div>
            )}

            <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 text-xs text-slate-600 sm:grid-cols-2">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-slate-400" />
                <span><strong className="text-slate-800">Location:</strong> {complaint.location}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-slate-400" />
                <span><strong className="text-slate-800">Submitted:</strong> {formatDateTime(complaint.createdAt)}</span>
              </div>
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-slate-400" />
                <span><strong className="text-slate-800">Citizen:</strong> {complaint.citizenName} ({complaint.citizenEmail})</span>
              </div>
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-slate-400" />
                <span><strong className="text-slate-800">Department:</strong> {complaint.departmentName || 'Unassigned'}</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-slate-400" />
                <span><strong className="text-slate-800">Officer:</strong> {complaint.assignedOfficerName || 'Pending assignment'}</span>
              </div>
              {complaint.resolvedAt && (
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  <span><strong className="text-slate-800">Resolved:</strong> {formatDateTime(complaint.resolvedAt)}</span>
                </div>
              )}
            </div>
          </div>

          {/* History Timeline */}
          <div className="card p-6 sm:p-8">
            <h2 className="text-base font-bold text-navy-900">Status History & Audit Log</h2>
            <div className="mt-5 space-y-5">
              {(complaint.history || []).map((h, idx) => (
                <div key={h.id} className="relative flex gap-4">
                  {idx !== complaint.history.length - 1 && (
                    <span className="absolute left-[11px] top-6 h-full w-0.5 bg-slate-200" />
                  )}
                  <div className="relative z-10 mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 ring-4 ring-white">
                    <Clock className="h-3.5 w-3.5 text-brand-600" />
                  </div>
                  <div className="min-w-0 flex-1 pb-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={h.newStatus} />
                      <span className="text-xs text-slate-400">{formatDateTime(h.createdAt)}</span>
                    </div>
                    {h.comment && <p className="mt-1.5 text-sm text-slate-700">{h.comment}</p>}
                    <p className="mt-1 text-xs text-slate-500">
                      Updated by <strong className="font-medium text-slate-700">{h.changedByName}</strong> ({formatEnum(h.changedByRole)})
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Action Panel */}
        <div className="lg:col-span-4">
          {canManage ? (
            <form onSubmit={handleUpdate} className="card sticky top-24 space-y-4 p-6">
              <h2 className="text-base font-bold text-navy-900">
                {user.role === 'ADMIN' ? 'Assign & Update Status' : 'Update Progress'}
              </h2>

              {user.role === 'ADMIN' && (
                <>
                  <div>
                    <label className="label-text">Department</label>
                    <select
                      value={departmentId}
                      onChange={(e) => {
                        setDepartmentId(e.target.value);
                        setOfficerId('');
                      }}
                      className="input-field"
                    >
                      <option value="">Select department</option>
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="label-text">Assign Officer</label>
                    <select
                      value={officerId}
                      onChange={(e) => setOfficerId(e.target.value)}
                      className="input-field"
                    >
                      <option value="">Select officer</option>
                      {filteredOfficers.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.fullName} — {o.departmentCode}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              <div>
                <label className="label-text">Status</label>
                <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-field">
                  {COMPLAINT_STATUSES.map((s) => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label-text">Resolution / Progress Comment</label>
                <textarea
                  rows={4}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Add notes for the citizen and audit log..."
                  className="input-field"
                />
              </div>

              <button type="submit" disabled={updating} className="btn-primary w-full">
                {updating ? 'Saving update...' : 'Save Update'}
              </button>
            </form>
          ) : (
            <div className="card p-6">
              <h2 className="text-sm font-bold text-navy-900">Tracking Information</h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Keep your tracking ID <span className="font-mono font-semibold text-navy-900">{complaint.trackingId}</span> for reference. You will see every official status update and resolution note in the history timeline.
              </p>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete Complaint"
        description={`Are you sure you want to delete ${complaint.trackingId}? This action cannot be undone.`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setConfirmDelete(false)}
      />
    </div>
  );
}
