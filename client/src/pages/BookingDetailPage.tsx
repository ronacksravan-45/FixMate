import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  CreditCard,
  Clock,
  User as UserIcon,
  Phone,
} from 'lucide-react';
import { api } from '../lib/api';
import { Booking } from '../types';
import { useToast } from '../context/ToastContext';
import { BookingTimeline, StatusBadge } from '../components/StatusBadge';
import { RatingStars } from '../components/RatingStars';
import { DemoBadge } from '../components/DemoBadge';
import { LoadingSpinner } from '../components/LoadingState';
import { formatDate, formatDateTime, formatINR } from '../lib/format';

export function BookingDetailPage() {
  const { id } = useParams();
  const { showToast } = useToast();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api<{ booking: Booking }>(`/bookings/${id}`);
      setBooking(res.booking);
    } catch (err: any) {
      showToast(err.message || 'Could not load booking.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (loading) return <LoadingSpinner label="Loading booking details..." />;
  if (!booking) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <p className="text-xl font-bold text-white">Booking not found</p>
        <Link to="/bookings" className="fm-btn-primary text-sm">
          Back to My Bookings
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 pb-24 md:pb-12">
      <Link
        to="/bookings"
        className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Bookings
      </Link>

      {/* Header */}
      <div className="fm-card p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="font-mono text-sm font-bold text-[#FF9B52]">
                {booking.bookingCode}
              </span>
              <StatusBadge status={booking.status} />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              {booking.service.name}
            </h1>
            <p className="text-sm text-slate-400">{booking.category.name}</p>
          </div>
          <div className="sm:text-right">
            <p className="text-xs text-slate-400">Total Estimate</p>
            <p className="text-3xl font-extrabold text-[#FF6B00]">
              {formatINR(booking.totalAmount)}
            </p>
            {booking.payment?.status === 'PENDING' && booking.status !== 'Cancelled' && (
              <Link
                to={`/payment/${booking.id}`}
                className="inline-block mt-2 text-xs font-semibold text-[#FF6B00] hover:underline"
              >
                Complete Payment Step →
              </Link>
            )}
          </div>
        </div>

        <BookingTimeline currentStatus={booking.status} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Details */}
        <div className="lg:col-span-7 space-y-6">
          <div className="fm-card p-6 space-y-4">
            <h2 className="text-lg font-bold text-white">Service Details</h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <CalendarDays className="w-4 h-4 text-[#FF6B00] mt-0.5 shrink-0" />
                <div>
                  <p className="text-slate-400 text-xs">Scheduled Date & Slot</p>
                  <p className="text-white font-semibold">
                    {formatDate(booking.scheduledDate)} • {booking.timeSlot}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#FF6B00] mt-0.5 shrink-0" />
                <div>
                  <p className="text-slate-400 text-xs">Service Address</p>
                  <p className="text-white">{booking.serviceAddressText}</p>
                </div>
              </div>
              <div className="pt-2 border-t border-[#262626]">
                <p className="text-slate-400 text-xs mb-1">Problem Description</p>
                <p className="text-slate-200">{booking.problemDescription}</p>
              </div>
              {booking.technicianNotes && (
                <div className="pt-2 border-t border-[#262626]">
                  <p className="text-slate-400 text-xs mb-1">Technician Notes</p>
                  <p className="text-emerald-200">{booking.technicianNotes}</p>
                </div>
              )}
              {booking.cancellationReason && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-200">
                  <strong>Cancellation Reason:</strong> {booking.cancellationReason}
                </div>
              )}
              {booking.problemImages.length > 0 && (
                <div className="pt-2 border-t border-[#262626]">
                  <p className="text-slate-400 text-xs mb-2">Uploaded Photos</p>
                  <div className="flex flex-wrap gap-2.5">
                    {booking.problemImages.map((img) => (
                      <a
                        key={img}
                        href={img}
                        target="_blank"
                        rel="noreferrer"
                        className="w-20 h-20 rounded-xl overflow-hidden border border-[#333333] hover:border-[#FF6B00] transition"
                      >
                        <img src={img} alt="Issue" className="w-full h-full object-cover" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Status History */}
          <div className="fm-card p-6 space-y-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#FF6B00]" />
              Activity Log
            </h2>
            <div className="space-y-3">
              {booking.statusHistory.map((h, i) => (
                <div key={i} className="flex items-start gap-3 text-sm">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FF6B00] mt-1.5 shrink-0" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-white">{h.status}</span>
                      <span className="text-[11px] text-slate-500">
                        {formatDateTime(h.timestamp)}
                      </span>
                    </div>
                    {h.note && <p className="text-xs text-slate-400 mt-0.5">{h.note}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Technician & Payment */}
        <div className="lg:col-span-5 space-y-6">
          <div className="fm-card p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white">Assigned Technician</h2>
              {booking.technician?.isDemo && <DemoBadge label="Demo" />}
            </div>
            {booking.technician ? (
              <div className="space-y-2.5">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[#FF6B00]/15 text-[#FF6B00] flex items-center justify-center">
                    <UserIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-white">{booking.technician.name}</p>
                    <p className="text-xs text-slate-400">
                      {booking.technician.specialization}
                    </p>
                  </div>
                </div>
                {booking.technician.phone && (
                  <p className="text-xs text-slate-300 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#FF6B00]" />
                    {booking.technician.phone} (Demo contact)
                  </p>
                )}
                <Link
                  to={`/technicians/${booking.technician.id}`}
                  className="fm-btn-secondary w-full text-xs !py-2"
                >
                  View Technician Profile
                </Link>
              </div>
            ) : (
              <p className="text-sm text-slate-400">
                Waiting for technician assignment.
              </p>
            )}
          </div>

          <div className="fm-card p-6 space-y-3">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-[#FF6B00]" />
              Payment Summary
            </h2>
            <div className="space-y-2 text-xs text-slate-300">
              <div className="flex justify-between">
                <span>Service Charge</span>
                <span>{formatINR(booking.serviceCharge)}</span>
              </div>
              <div className="flex justify-between">
                <span>Visit Fee</span>
                <span>{formatINR(booking.visitCharge)}</span>
              </div>
              {booking.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Discount</span>
                  <span>-{formatINR(booking.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Tax (GST)</span>
                <span>{formatINR(booking.taxAmount)}</span>
              </div>
              <div className="flex justify-between text-sm font-extrabold text-white border-t border-[#262626] pt-2">
                <span>Total</span>
                <span>{formatINR(booking.totalAmount)}</span>
              </div>
            </div>
            {booking.payment && (
              <div className="pt-2 border-t border-[#262626] flex items-center justify-between">
                <span className="text-xs text-slate-400">
                  {booking.payment.method === 'CASH_ON_SERVICE'
                    ? 'Cash on Service'
                    : 'Online (Test Mode)'}
                </span>
                <StatusBadge status={booking.payment.status} />
              </div>
            )}
          </div>

          {booking.review && (
            <div className="fm-card p-6 space-y-2">
              <h2 className="text-base font-bold text-white">Your Review</h2>
              <RatingStars rating={booking.review.rating} size="md" />
              <p className="text-sm text-slate-300">"{booking.review.comment}"</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

