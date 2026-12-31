import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, Building2, Mail, Phone } from 'lucide-react';
import { departmentApi } from '../../api/services';
import { PageHeader } from '../../components/common/PageHeader';
import { ActiveBadge } from '../../components/common/Badges';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { getApiErrorMessage } from '../../utils/formatters';

export function DepartmentsPage() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const loadDepartments = async () => {
    setLoading(true);
    try {
      const data = await departmentApi.getAll();
      setDepartments(data);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load departments'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDepartments();
  }, []);

  const openCreate = () => {
    setEditing(null);
    reset({ name: '', code: '', description: '', contactEmail: '', contactPhone: '', active: true });
    setModalOpen(true);
  };

  const openEdit = (dept) => {
    setEditing(dept);
    reset({
      name: dept.name,
      code: dept.code,
      description: dept.description || '',
      contactEmail: dept.contactEmail || '',
      contactPhone: dept.contactPhone || '',
      active: dept.active,
    });
    setModalOpen(true);
  };

  const onSubmit = async (values) => {
    setSaving(true);
    try {
      if (editing) {
        await departmentApi.update(editing.id, values);
        toast.success('Department updated');
      } else {
        await departmentApi.create(values);
        toast.success('Department created');
      }
      setModalOpen(false);
      loadDepartments();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to save department'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await departmentApi.remove(deleteTarget.id);
      toast.success('Department deleted');
      setDeleteTarget(null);
      loadDepartments();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Cannot delete department'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Department Management"
        description="Configure municipal departments, monitor workload, and track resolution performance."
        actions={
          <button type="button" onClick={openCreate} className="btn-primary">
            <Plus className="h-4 w-4" />
            Add Department
          </button>
        }
      />

      {loading ? (
        <LoadingSpinner label="Loading departments..." />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {departments.map((d) => (
            <div key={d.id} className="card-hover flex flex-col justify-between p-6">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                      <Building2 className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-navy-900">{d.name}</h3>
                      <span className="font-mono text-xs font-semibold text-slate-500">{d.code}</span>
                    </div>
                  </div>
                  <ActiveBadge active={d.active} />
                </div>

                <p className="mt-3 text-xs leading-relaxed text-slate-600">
                  {d.description || 'No description provided.'}
                </p>

                <div className="mt-4 space-y-1 text-xs text-slate-500">
                  {d.contactEmail && (
                    <p className="flex items-center gap-2"><Mail className="h-3.5 w-3.5 text-slate-400" />{d.contactEmail}</p>
                  )}
                  {d.contactPhone && (
                    <p className="flex items-center gap-2"><Phone className="h-3.5 w-3.5 text-slate-400" />{d.contactPhone}</p>
                  )}
                </div>

                <div className="mt-5 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center">
                  <div>
                    <p className="text-base font-bold text-navy-900">{d.officerCount}</p>
                    <p className="text-[11px] text-slate-500">Officers</p>
                  </div>
                  <div>
                    <p className="text-base font-bold text-amber-600">{d.pendingComplaints}</p>
                    <p className="text-[11px] text-slate-500">Pending</p>
                  </div>
                  <div>
                    <p className="text-base font-bold text-emerald-600">{d.resolutionRate}%</p>
                    <p className="text-[11px] text-slate-500">Resolved</p>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
                <button type="button" onClick={() => openEdit(d)} className="btn-secondary px-3 py-1.5 text-xs">
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(d)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Department' : 'Create Department'}
        subtitle="Municipal departments receive routed citizen complaints and service requests."
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="label-text">Department Name *</label>
              <input className="input-field" {...register('name', { required: 'Name is required' })} />
              {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>}
            </div>
            <div>
              <label className="label-text">Code *</label>
              <input className="input-field uppercase" placeholder="WTR" {...register('code', { required: 'Code is required' })} />
              {errors.code && <p className="mt-1 text-xs text-rose-600">{errors.code.message}</p>}
            </div>
          </div>
          <div>
            <label className="label-text">Description</label>
            <textarea rows={3} className="input-field" {...register('description')} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Contact Email</label>
              <input type="email" className="input-field" {...register('contactEmail')} />
            </div>
            <div>
              <label className="label-text">Contact Phone</label>
              <input className="input-field" {...register('contactPhone')} />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-brand-600" {...register('active')} />
            Active department
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : editing ? 'Update Department' : 'Create Department'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Department"
        description={`Delete "${deleteTarget?.name}"? Departments with assigned officers or complaints cannot be deleted.`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
