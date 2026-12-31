import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Save, Shield } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { citizenApi } from '../../api/services';
import { PageHeader } from '../../components/common/PageHeader';
import { ROLE_LABELS } from '../../utils/constants';
import { formatDate, getApiErrorMessage, getInitials } from '../../utils/formatters';

export function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      fullName: user?.fullName || '',
      phone: user?.phone || '',
      address: user?.address || '',
    },
  });

  const onSubmit = async (values) => {
    setSaving(true);
    try {
      await citizenApi.update(user.id, values);
      await refreshUser();
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update profile'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader title="My Profile" description="Manage your personal contact information and account overview." />

      <div className="card p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-4 border-b border-slate-100 pb-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-navy-900 text-xl font-bold text-white">
            {getInitials(user?.fullName)}
          </div>
          <div>
            <h2 className="text-xl font-bold text-navy-900">{user?.fullName}</h2>
            <p className="text-sm text-slate-500">{user?.email}</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-0.5 font-semibold text-brand-700">
                <Shield className="h-3 w-3" /> {ROLE_LABELS[user?.role] || user?.role}
              </span>
              {user?.departmentName && (
                <span className="text-slate-500">{user.departmentName}</span>
              )}
              <span className="text-slate-400">· Joined {formatDate(user?.createdAt)}</span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label className="label-text">Full Name</label>
            <input className="input-field" {...register('fullName', { required: 'Full name is required', minLength: 2 })} />
            {errors.fullName && <p className="mt-1 text-xs text-rose-600">{errors.fullName.message}</p>}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Email (read-only)</label>
              <input className="input-field" value={user?.email || ''} disabled />
            </div>
            <div>
              <label className="label-text">Phone Number</label>
              <input className="input-field" {...register('phone')} />
            </div>
          </div>
          <div>
            <label className="label-text">Address</label>
            <input className="input-field" {...register('address')} />
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" disabled={saving} className="btn-primary">
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
