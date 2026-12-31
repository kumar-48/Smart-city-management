import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Star, MessageSquareHeart, Send } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { complaintApi, feedbackApi } from '../../api/services';
import { PageHeader } from '../../components/common/PageHeader';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { formatDateTime, getApiErrorMessage } from '../../utils/formatters';

export function FeedbackPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const preselectedComplaintId = searchParams.get('complaintId') || '';

  const [items, setItems] = useState([]);
  const [myComplaints, setMyComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  const [rating, setRating] = useState(5);
  const [complaintId, setComplaintId] = useState(preselectedComplaintId);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const canSubmit = user?.role === 'CITIZEN' || user?.role === 'ADMIN';

  const loadData = async () => {
    setLoading(true);
    try {
      const fb = await feedbackApi.getAll({ size: 30 });
      setItems(fb.content || []);
      if (user?.role === 'CITIZEN') {
        const comps = await complaintApi.getMy({ size: 50 });
        setMyComplaints(comps.content || []);
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load feedback'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await feedbackApi.create({
        rating,
        complaintId: complaintId ? Number(complaintId) : null,
        comment,
      });
      toast.success('Thank you for your feedback!');
      setComment('');
      setComplaintId('');
      setRating(5);
      loadData();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to submit feedback'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Citizen Feedback"
        description="Rate municipal service responsiveness and share suggestions to improve city operations."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {canSubmit && (
          <div className="lg:col-span-5">
            <form onSubmit={handleSubmit} className="card space-y-4 p-6">
              <h2 className="text-base font-bold text-navy-900">Share Your Experience</h2>

              <div>
                <label className="label-text">Rating</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="rounded-lg p-1.5 transition hover:bg-amber-50"
                      aria-label={`Rate ${star} stars`}
                    >
                      <Star
                        className={`h-7 w-7 ${
                          star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-1 text-sm font-semibold text-slate-700">{rating}/5</span>
                </div>
              </div>

              {user?.role === 'CITIZEN' && (
                <div>
                  <label className="label-text">Related Complaint (Optional)</label>
                  <select value={complaintId} onChange={(e) => setComplaintId(e.target.value)} className="input-field">
                    <option value="">General Platform Feedback</option>
                    {myComplaints.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.trackingId} — {c.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="label-text">Comment</label>
                <textarea
                  rows={4}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="How satisfied were you with our response?"
                  className="input-field"
                />
              </div>

              <button type="submit" disabled={submitting} className="btn-primary w-full">
                <Send className="h-4 w-4" />
                {submitting ? 'Submitting...' : 'Submit Feedback'}
              </button>
            </form>
          </div>
        )}

        <div className={canSubmit ? 'lg:col-span-7' : 'lg:col-span-12'}>
          {loading ? (
            <LoadingSpinner label="Loading feedback..." />
          ) : items.length === 0 ? (
            <EmptyState icon={MessageSquareHeart} title="No feedback yet" description="Submitted ratings and comments will appear here." />
          ) : (
            <div className="space-y-4">
              {items.map((f) => (
                <div key={f.id} className="card p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`h-4 w-4 ${s <= f.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`}
                        />
                      ))}
                      <span className="ml-2 text-xs font-semibold text-navy-900">{f.citizenName}</span>
                    </div>
                    <span className="text-xs text-slate-400">{formatDateTime(f.createdAt)}</span>
                  </div>
                  {f.complaintTrackingId && (
                    <p className="mt-1.5 font-mono text-xs font-medium text-brand-600">
                      Re: {f.complaintTrackingId} — {f.complaintTitle}
                    </p>
                  )}
                  <p className="mt-2 text-sm text-slate-700">{f.comment || 'No written comment.'}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
