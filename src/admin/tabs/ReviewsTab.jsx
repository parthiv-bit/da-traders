import React, { useState, useEffect } from 'react';
import {
  Star,
  Check,
  X,
  Trash2,
  RefreshCw,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Plus,
} from 'lucide-react';
import {
  getAllReviewsForAdmin,
  updateReviewStatus,
  deleteReview,
  addAdminReview,
} from '../../services/reviewService';

export default function ReviewsTab({ onDataChange }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'pending', 'approved', 'rejected'
  const [actingId, setActingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [statusMsg, setStatusMsg] = useState(null);

  // Add featured review form state
  const [adding, setAdding] = useState(false);
  const [savingNew, setSavingNew] = useState(false);
  const [newForm, setNewForm] = useState({
    name: '',
    role: 'Homeowner',
    rating: 5,
    title: '',
    serviceType: 'Experienced Painters',
    comment: '',
  });

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const data = await getAllReviewsForAdmin();
      setReviews(data);
    } catch (err) {
      console.error('Failed to load reviews for admin:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleStatus = async (id, status) => {
    setActingId(id);
    setStatusMsg(null);
    try {
      await updateReviewStatus(id, status);
      setReviews((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status } : r))
      );
      setStatusMsg({
        type: 'success',
        text: status === 'approved' ? 'Review approved and now visible on website.' : 'Review marked as rejected.',
      });
      onDataChange?.();
    } catch (err) {
      setStatusMsg({ type: 'error', text: 'Error updating review: ' + err.message });
    } finally {
      setActingId(null);
    }
  };

  const handleDelete = async (id) => {
    setActingId(id);
    setStatusMsg(null);
    try {
      await deleteReview(id);
      setReviews((prev) => prev.filter((r) => r.id !== id));
      setConfirmDeleteId(null);
      setStatusMsg({ type: 'success', text: 'Review deleted permanently.' });
      onDataChange?.();
    } catch (err) {
      setStatusMsg({ type: 'error', text: 'Error deleting review: ' + err.message });
    } finally {
      setActingId(null);
    }
  };

  const handleCreateReview = async (e) => {
    e.preventDefault();
    setSavingNew(true);
    setStatusMsg(null);
    try {
      const created = await addAdminReview(newForm);
      setReviews((prev) => [created, ...prev]);
      setNewForm({
        name: '',
        role: 'Homeowner',
        rating: 5,
        title: '',
        serviceType: 'Experienced Painters',
        comment: '',
      });
      setAdding(false);
      setStatusMsg({ type: 'success', text: 'Review published directly to the website!' });
      onDataChange?.();
    } catch (err) {
      const firstErr = err.validationErrors ? Object.values(err.validationErrors)[0] : err.message;
      setStatusMsg({ type: 'error', text: firstErr || 'Could not add review.' });
    } finally {
      setSavingNew(false);
    }
  };

  const filtered = reviews.filter((r) => {
    if (filter === 'all') return true;
    return r.status === filter;
  });

  const pendingCount = reviews.filter((r) => r.status === 'pending').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-extrabold text-2xl text-paint-charcoal flex items-center gap-2">
            <span>Customer Reviews Moderation</span>
            {pendingCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500 text-white">
                {pendingCount} Pending
              </span>
            )}
          </h2>
          <p className="text-xs text-paint-muted mt-0.5">
            Approve pending visitor reviews, reject spam, delete reviews, or publish a customer testimonial directly.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAdding(!adding)}
            className="px-4 py-2 rounded-xl bg-paint-terracotta hover:bg-[#5E0E00] text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-2xs"
          >
            {adding ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{adding ? 'Close Form' : 'Add Review'}</span>
          </button>

          <button
            type="button"
            onClick={fetchReviews}
            className="px-3.5 py-2 rounded-xl bg-white border border-paint-border text-xs font-bold text-paint-charcoal hover:bg-paint-surfaceAlt flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {statusMsg && (
        <div
          className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center gap-2 ${
            statusMsg.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {statusMsg.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Add Approved Review Panel */}
      {adding && (
        <form
          onSubmit={handleCreateReview}
          className="p-6 rounded-3xl bg-white border-2 border-paint-terracotta/30 shadow-card space-y-4"
        >
          <div className="flex items-center justify-between pb-3 border-b border-paint-border">
            <h3 className="font-display font-bold text-base text-paint-charcoal">
              Publish Customer Review
            </h3>
            <button
              type="button"
              onClick={() => setAdding(false)}
              className="text-xs font-bold text-paint-muted hover:text-paint-charcoal"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-paint-charcoal block">Customer Name *</label>
              <input
                type="text"
                required
                value={newForm.name}
                onChange={(e) => setNewForm({ ...newForm, name: e.target.value })}
                placeholder="e.g. Anand Varma"
                className="w-full px-3 py-2 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-paint-charcoal block">Role / Project</label>
              <input
                type="text"
                value={newForm.role}
                onChange={(e) => setNewForm({ ...newForm, role: e.target.value })}
                placeholder="e.g. Homeowner, Myloor"
                className="w-full px-3 py-2 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-paint-charcoal block">Star Rating</label>
              <select
                value={newForm.rating}
                onChange={(e) => setNewForm({ ...newForm, rating: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} Star{n !== 1 ? 's' : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-paint-charcoal block">Headline</label>
              <input
                type="text"
                value={newForm.title}
                onChange={(e) => setNewForm({ ...newForm, title: e.target.value })}
                placeholder="e.g. Great finish and reliable painters"
                className="w-full px-3 py-2 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-paint-charcoal block">Service</label>
              <select
                value={newForm.serviceType}
                onChange={(e) => setNewForm({ ...newForm, serviceType: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
              >
                <option value="Experienced Painters">Experienced Painters</option>
                <option value="Equipment Rental">Equipment Rental</option>
                <option value="Wall Painting Artists">Wall Painting Artists</option>
                <option value="3D Wall Art">3D Wall Art</option>
                <option value="Delivery Service">Delivery Service</option>
                <option value="Shop Visit & Products">Shop Visit &amp; Products</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-paint-charcoal block">Review Comment * (min 10 chars)</label>
            <textarea
              rows={3}
              required
              value={newForm.comment}
              onChange={(e) => setNewForm({ ...newForm, comment: e.target.value })}
              placeholder="Write the verified customer feedback..."
              className="w-full px-3 py-2 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta resize-none"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingNew}
              className="px-5 py-2.5 rounded-xl bg-paint-terracotta hover:bg-[#5E0E00] text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-60"
            >
              {savingNew ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
              <span>Publish Review</span>
            </button>
          </div>
        </form>
      )}

      {/* Filter Tabs */}
      <div className="inline-flex rounded-xl bg-paint-surfaceAlt p-1 border border-paint-border flex-wrap">
        {['all', 'pending', 'approved', 'rejected'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${
              filter === tab
                ? 'bg-white text-paint-charcoal shadow-2xs'
                : 'text-paint-muted hover:text-paint-charcoal'
            }`}
          >
            {tab} ({tab === 'all' ? reviews.length : reviews.filter((r) => r.status === tab).length})
          </button>
        ))}
      </div>

      {/* Reviews List */}
      {loading ? (
        <div className="py-20 text-center text-xs text-paint-muted flex items-center justify-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-paint-terracotta" />
          <span>Loading reviews...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center rounded-3xl bg-white border border-paint-border text-xs text-paint-muted space-y-2">
          <p className="font-bold text-paint-charcoal">No reviews found in this view.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((r) => (
            <div
              key={r.id}
              className={`p-6 rounded-3xl bg-white border transition-all space-y-4 flex flex-col justify-between ${
                r.status === 'pending'
                  ? 'border-amber-300 ring-2 ring-amber-100'
                  : 'border-paint-border'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < r.rating ? 'fill-amber-400 text-amber-400' : 'text-stone-300'
                        }`}
                      />
                    ))}
                    <span className="text-xs font-bold text-paint-charcoal ml-1">({r.rating}/5)</span>
                  </div>

                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                      r.status === 'approved'
                        ? 'bg-emerald-100 text-emerald-800'
                        : r.status === 'rejected'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {r.status}
                  </span>
                </div>

                {r.title && (
                  <h4 className="font-display font-bold text-sm text-paint-charcoal">
                    "{r.title}"
                  </h4>
                )}

                <p className="text-xs text-paint-muted leading-relaxed whitespace-pre-wrap">
                  {r.comment}
                </p>

                <div className="flex items-center gap-2 pt-1">
                  <span className="text-[11px] font-bold text-paint-charcoal">{r.name}</span>
                  <span className="text-[10px] text-paint-muted">({r.serviceType || 'Service'})</span>
                  <span className="text-[10px] text-stone-400 ml-auto">
                    {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : 'Recent'}
                  </span>
                </div>
              </div>

              {/* Moderation Controls */}
              <div className="pt-3 border-t border-paint-border flex items-center justify-between gap-2">
                {confirmDeleteId === r.id ? (
                  <div className="flex items-center justify-between w-full gap-2">
                    <span className="text-[11px] font-bold text-red-700">Delete permanently?</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={actingId === r.id}
                        onClick={() => handleDelete(r.id)}
                        className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-[11px] font-bold hover:bg-red-700"
                      >
                        Yes, Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1 rounded-lg bg-paint-surfaceAlt border border-paint-border text-[11px] font-bold"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-2">
                      {r.status !== 'approved' && (
                        <button
                          type="button"
                          disabled={actingId === r.id}
                          onClick={() => handleStatus(r.id, 'approved')}
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1 transition-colors disabled:opacity-60"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Approve</span>
                        </button>
                      )}

                      {r.status !== 'rejected' && (
                        <button
                          type="button"
                          disabled={actingId === r.id}
                          onClick={() => handleStatus(r.id, 'rejected')}
                          className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold inline-flex items-center gap-1 transition-colors disabled:opacity-60"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(r.id)}
                      className="p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 transition-colors"
                      title="Delete review"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
