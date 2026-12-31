import { useEffect, useState, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Plus, Pencil, Search, UserX } from 'lucide-react';
import { departmentApi, officerApi } from '../../api/services';
import { PageHeader } from '../../components/common/PageHeader';
import { ActiveBadge } from '../../components/common/Badges';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { getApiErrorMessage } from '../../utils/formatters';

export function OfficersPage() {
  const [officers, setOfficers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const [deactivateTarget, setDeactivateTarget] = useState(null);
  const [deactivating, setDeactivating] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const loadOfficers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await officerApi.getAll({
        search: search || undefined,
        departmentId: departmentFilter || undefined,
        size: 50,
      });
      setOfficers(res.content || []);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load officers'));
    } finally {
      setLoading(false);
    }
  }, [search, departmentFilter]);

  useEffect(() => {
    loadOfficers();
  }, [loadOfficers]);

  useEffect(() => {
    departmentApi.getAll().then(setDepartments).catch(() => {});
  }, []);

  const openCreate = () => {
    setEditing(null);
    reset({
      fullName: '',
      email: '',
      password: '',
      phone: '',
      address: '',
      departmentId: departments[0]?.id ? String(departments[0].id) : '',
      employeeCode: '',
      designation: '',
      active: true,
    });
    setModalOpen(true);
  };

  const openEdit = (o) => {
    setEditing(o);
    reset({
      fullName: o.fullName,
      phone: o.phone || '',
      address: o.address || '',
      departmentId: String(o.departmentId),
      designation: o.designation,
      active: o.active,
    });
    setModalOpen(true);
  };

  const onSubmit = async (values) => {
    setSaving(true);
    try {
      const payload = { ...values, departmentId: Number(values.departmentId) };
      if (editing) {
        await officerApi.update(editing.id, payload);
        toast.success('Officer updated');
      } else {
        await officerApi.create(payload);
        toast.success('Officer account created');
      }
      setModalOpen(false);
      loadOfficers();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to save officer'));
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async () => {
    if (!deactivateTarget) return;
    setDeactivating(true);
    try {
      await officerApi.remove(deactivateTarget.id);
      toast.success('Officer account deactivated');
      setDeactivateTarget(null);
      loadOfficers();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to deactivate officer'));
    } finally {
      setDeactivating(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Officer Management"
        description="Add department officers, assign teams, and track assigned case resolution counts."
        actions={
          <button type="button" onClick={openCreate} className="btn-primary">
            <Plus className="h-4 w-4" />
            Add Officer
          </button>
        }
      />

      <div className="card grid gap-3 p-4 md:grid-cols-12">
        <div className="relative md:col-span-6">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search officer name, email, employee code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-10"
          />
        </div>
        <select
          value={departmentFilter}
          onChange={(e) => setDepartmentFilter(e.target.value)}
          className="input-field md:col-span-4"
        >
          <option value="">All Departments</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading officers..." />
      ) : officers.length === 0 ? (
        <EmptyState title="No officers found" description="Try adjusting filters or create a new department officer account." />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Officer</th>
                  <th className="px-5 py-3.5">Employee Code</th>
                  <th className="px-5 py-3.5">Department</th>
                  <th className="px-5 py-3.5">Assigned / Resolved</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {officers.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50/80">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-navy-900">{o.fullName}</p>
                      <p className="text-xs text-slate-500">{o.designation} · {o.email}</p>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-slate-700">{o.employeeCode}</td>
                    <td className="px-5 py-4">
                      <span className="font-medium text-slate-800">{o.departmentName}</span>
                    </td>
                    <td className="px-5 py-4 text-xs">
                      <span className="font-semibold text-navy-900">{o.assignedComplaints}</span> assigned ·{' '}
                      <span className="font-semibold text-emerald-600">{o.resolvedComplaints}</span> resolved
                    </td>
                    <td className="px-5 py-4"><ActiveBadge active={o.active} /></td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(o)}
                          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-brand-600"
                          title="Edit officer"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        {o.active && (
                          <button
                            type="button"
                            onClick={() => setDeactivateTarget(o)}
                            className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                            title="Deactivate officer"
                          >
                            <UserX className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Update Officer Account' : 'Add Department Officer'}
        size="lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Full Name *</label>
              <input className="input-field" {...register('fullName', { required: 'Name is required' })} />
              {errors.fullName && <p className="mt-1 text-xs text-rose-600">{errors.fullName.message}</p>}
            </div>
            <div>
              <label className="label-text">Designation *</label>
              <input className="input-field" placeholder="Field Engineer" {...register('designation', { required: 'Designation is required' })} />
            </div>
          </div>

          {!editing && (
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="label-text">Email *</label>
                <input type="email" className="input-field" {...register('email', { required: 'Email is required' })} />
              </div>
              <div>
                <label className="label-text">Employee Code *</label>
                <input className="input-field uppercase" placeholder="EMP-WTR-105" {...register('employeeCode', { required: 'Required' })} />
              </div>
              <div className="sm:col-span-3">
                <label className="label-text">Temporary Password *</label>
                <input type="password" className="input-field" placeholder="Minimum 6 characters" {...register('password', { required: 'Required', minLength: 6 })} />
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Department *</label>
              <select className="input-field" {...register('departmentId', { required: 'Select department' })}>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text">Phone</label>
              <input className="input-field" {...register('phone')} />
            </div>
          </div>

          <div>
            <label className="label-text">Office / Address</label>
            <input className="input-field" {...register('address')} />
          </div>

          {editing && (
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-brand-600" {...register('active')} />
              Account active
            </label>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Officer'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deactivateTarget)}
        title="Deactivate Officer"
        description={`Deactivate ${deactivateTarget?.fullName}'s account? Historical complaint records will be preserved.`}
        confirmLabel="Deactivate"
        loading={deactivating}
        onConfirm={handleDeactivate}
        onClose={() => setDeactivateTarget(null)}
      />
    </div>
  );
}
