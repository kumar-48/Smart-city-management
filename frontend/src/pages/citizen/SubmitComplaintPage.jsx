import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { UploadCloud, X, CheckCircle2, ArrowLeft, MapPin } from 'lucide-react';
import { complaintApi } from '../../api/services';
import { PageHeader } from '../../components/common/PageHeader';
import { COMPLAINT_CATEGORIES, PRIORITIES } from '../../utils/constants';
import { getApiErrorMessage } from '../../utils/formatters';

export function SubmitComplaintPage() {
  const navigate = useNavigate();
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: '',
      description: '',
      category: 'WATER_SUPPLY',
      priority: 'MEDIUM',
      location: '',
    },
  });

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be 5MB or smaller');
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const clearImage = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(null);
    setImagePreview(null);
  };

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      let imageUrl = null;
      if (imageFile) {
        const uploaded = await complaintApi.uploadImage(imageFile);
        imageUrl = uploaded.url;
      }
      const created = await complaintApi.create({ ...values, imageUrl });
      toast.success(`Complaint submitted! Tracking ID: ${created.trackingId}`);
      navigate(`/complaints/${created.id}`);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to submit complaint'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Report a Civic Problem"
        description="Provide clear details and optional photo evidence so the responsible department can resolve it quickly."
        actions={
          <Link to="/complaints" className="btn-secondary">
            <ArrowLeft className="h-4 w-4" />
            Back to Complaints
          </Link>
        }
      />

      <form onSubmit={handleSubmit(onSubmit)} className="card space-y-6 p-6 sm:p-8" noValidate>
        <div>
          <label className="label-text" htmlFor="title">Complaint Title *</label>
          <input
            id="title"
            placeholder="e.g. Broken water main near Oakridge School"
            className="input-field"
            {...register('title', {
              required: 'Title is required',
              minLength: { value: 5, message: 'Title must be at least 5 characters' },
              maxLength: { value: 180, message: 'Title is too long' },
            })}
          />
          {errors.title && <p className="mt-1 text-xs font-medium text-rose-600">{errors.title.message}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text" htmlFor="category">Category *</label>
            <select id="category" className="input-field" {...register('category', { required: true })}>
              {COMPLAINT_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text" htmlFor="priority">Urgency Level *</label>
            <select id="priority" className="input-field" {...register('priority', { required: true })}>
              {PRIORITIES.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="label-text" htmlFor="location">Location / Landmark *</label>
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="location"
              placeholder="e.g. Harbor View Rd & 4th Cross, Ward 2"
              className="input-field pl-10"
              {...register('location', {
                required: 'Location is required',
                minLength: { value: 3, message: 'Please enter a more specific location' },
              })}
            />
          </div>
          {errors.location && <p className="mt-1 text-xs font-medium text-rose-600">{errors.location.message}</p>}
        </div>

        <div>
          <label className="label-text" htmlFor="description">Detailed Description *</label>
          <textarea
            id="description"
            rows={5}
            placeholder="Describe the issue, when you first noticed it, and any safety hazards..."
            className="input-field"
            {...register('description', {
              required: 'Description is required',
              minLength: { value: 10, message: 'Please provide at least 10 characters' },
            })}
          />
          {errors.description && <p className="mt-1 text-xs font-medium text-rose-600">{errors.description.message}</p>}
        </div>

        <div>
          <label className="label-text">Evidence Photo (Optional)</label>
          {imagePreview ? (
            <div className="relative inline-block overflow-hidden rounded-xl border border-slate-200">
              <img src={imagePreview} alt="Upload preview" className="h-48 w-auto object-cover" />
              <button
                type="button"
                onClick={clearImage}
                className="absolute right-2 top-2 rounded-full bg-navy-900/80 p-1.5 text-white transition hover:bg-navy-900"
                aria-label="Remove image"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-8 text-center transition hover:border-brand-400 hover:bg-brand-50/40">
              <UploadCloud className="h-8 w-8 text-brand-600" />
              <p className="mt-2 text-sm font-semibold text-navy-900">Click to upload an image</p>
              <p className="mt-1 text-xs text-slate-500">JPG, PNG, WEBP, or GIF up to 5MB</p>
              <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
            </label>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
          <Link to="/citizen" className="btn-secondary">Cancel</Link>
          <button type="submit" disabled={submitting} className="btn-primary px-6">
            <CheckCircle2 className="h-4 w-4" />
            {submitting ? 'Submitting...' : 'Submit Complaint'}
          </button>
        </div>
      </form>
    </div>
  );
}
