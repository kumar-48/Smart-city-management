import { useEffect, useState, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Plus, Droplets, Zap, Trash2, Construction, Lightbulb, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { serviceRequestApi } from '../../api/services';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/Badges';
import { Modal } from '../../components/common/Modal';
import { Pagination } from '../../components/common/Pagination';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { SERVICE_TYPES, SERVICE_REQUEST_STATUSES } from '../../utils/constants';
import { formatDate, formatEnum, getApiErrorMessage } from '../../utils/formatters';

const SERVICE_ICONS = {
  WATER_CONNECTION: Droplets,
  ELECTRICITY_CONNECTION: Zap,
  WASTE_COLLECTION: Trash2,
  ROAD_MAINTENANCE: Construction,
  STREETLIGHT_REPAIR: Lightbulb,
};

export function ServiceRequestsPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [meta, setMeta] = useState({ totalPages: 0, totalElements: 0, size: 10 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [updateTarget, setUpdateTarget] = useState(null);
  const [newStatus, setNewStatus] = useState('APPROVED');
  const [adminNotes, setAdminNotes] = useState('');
  const [updating, setUpdating] = useState(false);

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm({
    defaultValues: { serviceType: 'WATER_CONNECTION', title: '', description: '', address: '' },
  });

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const res = await serviceRequestApi.getAll({
        page,
        size: 10,
        search: search || undefined,
        status: statusFilter || undefined,
        serviceType: typeFilter || undefined,
      });
      setRequests(res.content || []);
      setMeta({ totalPages: res.totalPages, totalElements: res.totalElements, size: res.size });
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load service requests'));
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, typeFilter]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const openNewService = (type = 'WATER_CONNECTION') => {
    reset({ serviceType: type, title: '', description: '', address: user?.address || '' });
    setValue('serviceType', type);
    setCreateOpen(true);
  };

  const onCreate = async (values) => {
    setSaving(true);
    try {
      const created = await serviceRequestApi.create(values);
      toast.success(`Service request ${created.requestNumber} submitted!`);
      setCreateOpen(false);
      loadRequests();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to submit service request'));
    } finally {
      setSaving(false);
    }
  };

  const openUpdate = (sr) => {
    setUpdateTarget(sr);
    setNewStatus(sr.status);
    setAdminNotes(sr.adminNotes || '');
  };

  const onUpdateStatus = async (e) => {
    e.preventDefault();
    if (!updateTarget) return;
    setUpdating(true);
    try {
      await serviceRequestApi.updateStatus(updateTarget.id, { status: newStatus, adminNotes });
      toast.success('Service request updated');
      setUpdateTarget(null);
      loadRequests();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update status'));
    } finally {
      setUpdating(false);
    }
  };

  const canCreate = user?.role === 'CITIZEN' || user?.role === 'ADMIN';
  const canUpdate = user?.role === 'ADMIN' || user?.role === 'DEPARTMENT_OFFICER';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Smart City Services"
        description="Apply for municipal utility connections, scheduled pickups, and infrastructure maintenance."
        actions={
          canCreate && (
            <button type="button" onClick={() => openNewService()} className="btn-primary">
              <Plus className="h-4 w-4" />
              New Service Request
            </button>
          )
        }
      />

      {/* Service Quick Cards for Citizens */}
      {canCreate && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {SERVICE_TYPES.map((st) => {
            const Icon = SERVICE_ICONS[st.value] || Droplets;
            return (
              <button
                key={st.value}
                type="button"
                onClick={() => openNewService(st.value)}
                className="card-hover flex flex-col items-start p-4 text-left"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <Icon className="h-4 w-4" />
                </div>
                <p className="mt-3 text-sm font-bold text-navy-900">{st.label}</p>
                <p className="mt-1 line-clamp-2 text-xs text-slate-500">{st.description}</p>
              </button>
            );
          })}
        </div>
      )}

      {/* Filters */}
      <div className="card grid gap-3 p-4 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search request number, title, or address..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            className="input-field pl-10"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value);
            setPage(0);
          }}
          className="input-field md:col-span-4"
        >
          <option value="">All Service Types</option>
          {SERVICE_TYPES.map((t) => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(0);
          }}
          className="input-field md:col-span-3"
        >
          <option value="">All Statuses</option>
          {SERVICE_REQUEST_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading service requests..." />
      ) : requests.length === 0 ? (
        <EmptyState title="No service requests found" description="Submit a new municipal service request to get started." />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Request #</th>
                  <th className="px-5 py-3.5">Service</th>
                  <th className="px-5 py-3.5">Citizen / Address</th>
                  <th className="px-5 py-3.5">Department</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Date</th>
                  {canUpdate && <th className="px-5 py-3.5 text-right">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map((sr) => (
                  <tr key={sr.id} className="hover:bg-slate-50/80">
                    <td className="whitespace-nowrap px-5 py-4 font-mono text-xs font-semibold text-brand-600">
                      {sr.requestNumber}
                    </td>
                    <td className="max-w-xs px-5 py-4">
                      <p className="font-semibold text-navy-900">{sr.title}</p>
                      <p className="text-xs text-slate-500">{formatEnum(sr.serviceType)}</p>
                      {sr.adminNotes && (
                        <p className="mt-1 text-xs text-emerald-700">Note: {sr.adminNotes}</p>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-xs font-medium text-slate-800">{sr.citizenName}</p>
                      <p className="text-xs text-slate-500">{sr.address}</p>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-700">{sr.departmentName || 'Unassigned'}</td>
                    <td className="px-5 py-4"><StatusBadge status={sr.status} /></td>
                    <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500">{formatDate(sr.createdAt)}</td>
                    {canUpdate && (
                      <td className="px-5 py-4 text-right">
                        <button type="button" onClick={() => openUpdate(sr)} className="btn-secondary px-3 py-1.5 text-xs">
                          Update
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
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

      {/* Create Service Request Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="New Service Request">
        <form onSubmit={handleSubmit(onCreate)} className="space-y-4">
          <div>
            <label className="label-text">Service Type *</label>
            <select className="input-field" {...register('serviceType', { required: true })}>
              {SERVICE_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text">Title *</label>
            <input className="input-field" placeholder="e.g. New residential water connection" {...register('title', { required: 'Title is required', minLength: 5 })} />
            {errors.title && <p className="mt-1 text-xs text-rose-600">{errors.title.message}</p>}
          </div>
          <div>
            <label className="label-text">Service Address *</label>
            <input className="input-field" placeholder="Full street address and ward" {...register('address', { required: 'Address is required', minLength: 5 })} />
          </div>
          <div>
            <label className="label-text">Details *</label>
            <textarea rows={4} className="input-field" placeholder="Describe your service request..." {...register('description', { required: 'Description is required', minLength: 10 })} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setCreateOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Update Status Modal */}
      <Modal open={Boolean(updateTarget)} onClose={() => setUpdateTarget(null)} title={`Update ${updateTarget?.requestNumber || ''}`} size="sm">
        <form onSubmit={onUpdateStatus} className="space-y-4">
          <div>
            <label className="label-text">Status</label>
            <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className="input-field">
              {SERVICE_REQUEST_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text">Official Notes</label>
            <textarea rows={3} value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} className="input-field" placeholder="Inspection schedule or approval remarks..." />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setUpdateTarget(null)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={updating} className="btn-primary">
              {updating ? 'Saving...' : 'Save Status'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
