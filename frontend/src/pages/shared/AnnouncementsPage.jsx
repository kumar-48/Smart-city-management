import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Plus, Megaphone, Trash2, Pencil } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { announcementApi } from '../../api/services';
import { PageHeader } from '../../components/common/PageHeader';
import { PriorityBadge } from '../../components/common/Badges';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { PRIORITIES } from '../../utils/constants';
import { formatDateTime, getApiErrorMessage } from '../../utils/formatters';

export function AnnouncementsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { register, handleSubmit, reset } = useForm();

  const loadAnnouncements = async () => {
    setLoading(true);
    try {
      const res = await announcementApi.getAll({ activeOnly: !isAdmin, page: 0, size: 50 });
      setItems(res.content || []);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load announcements'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnnouncements();
  }, [isAdmin]);

  const openCreate = () => {
    setEditing(null);
    reset({ title: '', content: '', category: 'Infrastructure', priority: 'MEDIUM', active: true });
    setModalOpen(true);
  };

  const openEdit = (a) => {
    setEditing(a);
    reset({ title: a.title, content: a.content, category: a.category, priority: a.priority, active: a.active });
    setModalOpen(true);
  };

  const onSubmit = async (values) => {
    setSaving(true);
    try {
      if (editing) {
        await announcementApi.update(editing.id, values);
        toast.success('Announcement updated');
      } else {
        await announcementApi.create(values);
        toast.success('Announcement published');
      }
      setModalOpen(false);
      loadAnnouncements();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to save announcement'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await announcementApi.remove(deleteTarget.id);
      toast.success('Announcement deleted');
      setDeleteTarget(null);
      loadAnnouncements();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete announcement'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="City Announcements"
        description="Official municipal updates, scheduled maintenance alerts, and community programs."
        actions={
          isAdmin && (
            <button type="button" onClick={openCreate} className="btn-primary">
              <Plus className="h-4 w-4" />
              Publish Announcement
            </button>
          )
        }
      />

      {loading ? (
        <LoadingSpinner label="Loading announcements..." />
      ) : items.length === 0 ? (
        <EmptyState icon={Megaphone} title="No announcements posted" description="Check back later for city alerts and updates." />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {items.map((a) => (
            <div key={a.id} className="card-hover flex flex-col justify-between p-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
                      {a.category}
                    </span>
                    <PriorityBadge priority={a.priority} />
                    {!a.active && (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">Draft/Hidden</span>
                    )}
                  </div>
                  <span className="text-xs text-slate-400">{formatDateTime(a.createdAt)}</span>
                </div>
                <h2 className="mt-3 text-lg font-bold text-navy-900">{a.title}</h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">{a.content}</p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs text-slate-500">
                <span>Published by <strong className="text-slate-700">{a.publishedByName}</strong></span>
                {isAdmin && (
                  <div className="flex items-center gap-1.5">
                    <button type="button" onClick={() => openEdit(a)} className="rounded-lg p-1.5 hover:bg-slate-100 hover:text-brand-600">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => setDeleteTarget(a)} className="rounded-lg p-1.5 hover:bg-rose-50 hover:text-rose-600">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Announcement' : 'Publish Announcement'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="label-text">Title *</label>
            <input className="input-field" {...register('title', { required: true, minLength: 4 })} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Category</label>
              <input className="input-field" placeholder="Infrastructure, Safety..." {...register('category')} />
            </div>
            <div>
              <label className="label-text">Priority</label>
              <select className="input-field" {...register('priority')}>
                {PRIORITIES.map((p) => (
                  <option key={p.value} value={p.value}>{p.label}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="label-text">Message *</label>
            <textarea rows={5} className="input-field" {...register('content', { required: true, minLength: 10 })} />
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-brand-600" {...register('active')} />
            Visible to public and citizens
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Publish'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Announcement"
        description={`Remove "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
