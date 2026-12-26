import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, MapPin, Star, ArrowRight, Plus } from 'lucide-react';
import { api } from '../lib/api';
import { Booking } from '../types';
import { useToast } from '../context/ToastContext';
import { StatusBadge } from '../components/StatusBadge';
import { RatingStars } from '../components/RatingStars';
import { Modal } from '../components/Modal';
import { EmptyState, LoadingSpinner } from '../components/LoadingState';
import { formatDate, formatINR } from '../lib/format';

export function BookingsPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState<'upcoming' | 'completed' | 'cancelled'>('upcoming');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  const [reviewBooking, setReviewBooking] = useState<Booking | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const [cancelBooking, setCancelBooking] = useState<Booking | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  const loadBookings = async () => {
    setLoading(true);
    try {
      const res = await api<{ bookings: Booking[] }>(`/bookings?group=${tab}`);
      setBookings(res.bookings);
    } catch (err: any) {
      showToast(err.message || 'Could not load bookings.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewBooking) return;
    setSubmittingReview(true);
    try {
      await api('/reviews', {
        method: 'POST',
        body: JSON.stringify({
          bookingId: reviewBooking.id,
          rating,
          comment: comment.trim(),
        }),
      });
      showToast('Thank you for reviewing your service!', 'success');
      setReviewBooking(null);
      setComment('');
      setRating(5);
      loadBookings();
    } catch (err: any) {
      showToast(err.message || 'Failed to submit review.', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleCancel = async () => {
    if (!cancelBooking) return;
    setCancelling(true);
    try {
      await api(`/bookings/${cancelBooking.id}/cancel`, {
        method: 'POST',
        body: JSON.stringify({ reason: cancelReason || 'Cancelled by customer' }),
      });
      showToast('Booking cancelled.', 'info');
      setCancelBooking(null);
      setCancelReason('');
      loadBookings();
    } catch (err: any) {
      showToast(err.message || 'Could not cancel booking.', 'error');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 pb-24 md:pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#FF6B00] mb-1">
            Booking Management
          </p>
          <h1 className="text-3xl font-extrabold text-white">My Bookings</h1>
        </div>
        <Link to="/book" className="fm-btn-primary text-sm">
          <Plus className="w-4 h-4" />
          New Booking
        </Link>
      </div>

      {/* Tabs */}
      <div className="inline-flex p-1 rounded-xl bg-[#161616] border border-[#2C2C2C]">
        {(['upcoming', 'completed', 'cancelled'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold capitalize transition ${
              tab === t
                ? 'bg-[#FF6B00] text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner label={`Loading ${tab} bookings...`} />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={<CalendarDays className="w-7 h-7" />}
          title={`No ${tab} bookings`}
          description={
            tab === 'upcoming'
              ? 'Need something repaired or cleaned? Book a demo technician across Tamil Nadu in seconds.'
              : `You have no ${tab} bookings to show right now.`
          }
          action={
            tab === 'upcoming' ? (
              <Link to="/categories" className="fm-btn-primary text-sm">
                Explore Services
              </Link>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {bookings.map((b) => {
            const canCancel = ['Pending', 'Confirmed', 'Technician Assigned'].includes(
              b.status
            );
            const canReview = b.status === 'Completed' && !b.review && b.technician;

            return (
              <div
                key={b.id}
                className="fm-card p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                <div className="space-y-2.5 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs font-bold text-[#FF9B52] bg-[#FF6B00]/10 border border-[#FF6B00]/25 px-2.5 py-0.5 rounded-full">
                      {b.bookingCode}
                    </span>
                    <StatusBadge status={b.status} />
                    {b.payment && (
                      <span className="text-[11px] text-slate-400">
                        Payment: {b.payment.method === 'CASH_ON_SERVICE' ? 'Cash on Service' : 'Online Test'} ({b.payment.status.replace(/_/g, ' ')})
                      </span>
                    )}
                  </div>

                  <h2 className="text-lg font-bold text-white">
                    {b.service.name}{' '}
                    <span className="text-sm font-medium text-slate-400">
                      ({b.category.name})
                    </span>
                  </h2>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-300">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="w-3.5 h-3.5 text-[#FF6B00]" />
                      {formatDate(b.scheduledDate)} • {b.timeSlot}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#FF6B00]" />
                      {b.city}
                    </span>
                    <span>
                      Technician:{' '}
                      <strong className="text-white">
                        {b.technician ? b.technician.name : 'Pending assignment'}
                      </strong>
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-3 shrink-0">
                  <p className="text-2xl font-extrabold text-white">
                    {formatINR(b.totalAmount)}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {canCancel && (
                      <button
                        type="button"
                        onClick={() => setCancelBooking(b)}
                        className="px-3.5 py-2 rounded-xl border border-red-500/30 text-xs font-semibold text-red-300 hover:bg-red-500/10 transition"
                      >
                        Cancel
                      </button>
                    )}
                    {canReview && (
                      <button
                        type="button"
                        onClick={() => setReviewBooking(b)}
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-amber-500/15 border border-amber-500/30 text-xs font-semibold text-amber-300 hover:bg-amber-500/25 transition"
                      >
                        <Star className="w-3.5 h-3.5" />
                        Rate & Review
                      </button>
                    )}
                    <Link
                      to={`/bookings/${b.id}`}
                      className="fm-btn-primary text-xs !py-2 !px-4"
                    >
                      Track & Details
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Review Modal */}
      <Modal
        open={Boolean(reviewBooking)}
        onClose={() => setReviewBooking(null)}
        title="Rate Your Service"
        subtitle={
          reviewBooking
            ? `${reviewBooking.service.name} with ${reviewBooking.technician?.name}`
            : ''
        }
      >
        <form onSubmit={handleSubmitReview} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">
              Your Rating
            </label>
            <RatingStars rating={rating} size="lg" interactive onChange={setRating} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Share your experience
            </label>
            <textarea
              rows={4}
              required
              minLength={5}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Was the technician punctual, polite, and thorough?"
              className="fm-input resize-none"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setReviewBooking(null)}
              className="fm-btn-secondary text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingReview}
              className="fm-btn-primary text-sm"
            >
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Cancel Modal */}
      <Modal
        open={Boolean(cancelBooking)}
        onClose={() => setCancelBooking(null)}
        title="Cancel Booking"
        subtitle={cancelBooking ? `Booking ID: ${cancelBooking.bookingCode}` : ''}
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-300">
            Are you sure you want to cancel this booking? Please let us know the reason (optional).
          </p>
          <textarea
            rows={3}
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            placeholder="e.g. Rescheduling to next week"
            className="fm-input resize-none"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCancelBooking(null)}
              className="fm-btn-secondary text-sm"
            >
              Keep Booking
            </button>
            <button
              type="button"
              disabled={cancelling}
              onClick={handleCancel}
              className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-semibold transition disabled:opacity-50"
            >
              {cancelling ? 'Cancelling...' : 'Confirm Cancel'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

