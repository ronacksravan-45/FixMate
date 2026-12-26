import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Banknote,
  CreditCard,
  ShieldAlert,
  CheckCircle2,
  ArrowRight,
  Lock,
} from 'lucide-react';
import { api } from '../lib/api';
import { Booking } from '../types';
import { useToast } from '../context/ToastContext';
import { DemoBadge } from '../components/DemoBadge';
import { LoadingSpinner } from '../components/LoadingState';
import { formatDate, formatINR } from '../lib/format';

interface PaymentConfig {
  onlinePaymentConfigured: boolean;
  mode: string;
}

export function PaymentPage() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [booking, setBooking] = useState<Booking | null>(null);
  const [payConfig, setPayConfig] = useState<PaymentConfig | null>(null);
  const [method, setMethod] = useState<'CASH_ON_SERVICE' | 'ONLINE_TEST'>('CASH_ON_SERVICE');
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [bRes, cfgRes] = await Promise.all([
          api<{ booking: Booking }>(`/bookings/${bookingId}`),
          api<PaymentConfig>('/payments/config'),
        ]);
        setBooking(bRes.booking);
        setPayConfig(cfgRes);
      } catch (err: any) {
        showToast(err.message || 'Could not load booking.', 'error');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [bookingId, showToast]);

  const handleConfirm = async () => {
    if (!booking) return;
    setProcessing(true);
    try {
      if (method === 'CASH_ON_SERVICE') {
        const res = await api<{ message: string }>(`/payments/${booking.id}/confirm-cash`, {
          method: 'POST',
        });
        showToast(res.message, 'success');
      } else {
        await api(`/payments/${booking.id}/create-online-order`, { method: 'POST' });
        const res = await api<{ message: string }>(
          `/payments/${booking.id}/complete-test-online`,
          { method: 'POST' }
        );
        showToast(res.message, 'info');
      }
      navigate(`/bookings/${booking.id}`, { replace: true });
    } catch (err: any) {
      showToast(err.message || 'Payment action failed', 'error');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading payment summary..." />;
  if (!booking) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <p className="text-xl font-bold text-white">Booking not found</p>
        <Link to="/bookings" className="fm-btn-primary text-sm">
          Go to My Bookings
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6 pb-24 md:pb-12">
      <div className="space-y-1.5">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-xs font-bold uppercase tracking-widest text-[#FF6B00]">
            Booking Checkout
          </p>
          <DemoBadge label="Demo Payment Mode" />
        </div>
        <h1 className="text-3xl font-extrabold text-white">
          Confirm Payment for {booking.bookingCode}
        </h1>
        <p className="text-sm text-slate-400">
          {booking.service.name} • {formatDate(booking.scheduledDate)} • {booking.timeSlot}
        </p>
      </div>

      {/* Clear Disclaimer Banner */}
      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3 text-xs sm:text-sm text-amber-100">
        <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold">Transparent Payment Disclosure</p>
          <p className="text-amber-200/85 mt-0.5">
            No real money is charged on this demo platform. Choose <strong>Cash on Service</strong>{' '}
            as the working demo option, or try the <strong>Online Payment (Test Mode)</strong>{' '}
            flow. Real payment confirmation requires gateway credentials and server-side webhook verification.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Payment Options */}
        <div className="lg:col-span-7 space-y-4">
          <button
            type="button"
            onClick={() => setMethod('CASH_ON_SERVICE')}
            className={`w-full p-5 rounded-2xl border text-left transition flex items-start gap-4 ${
              method === 'CASH_ON_SERVICE'
                ? 'bg-[#FF6B00]/12 border-[#FF6B00]'
                : 'bg-[#1A1A1A] border-[#333333] hover:border-[#FF6B00]/50'
            }`}
          >
            <div className="w-12 h-12 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
              <Banknote className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-white">Cash on Service</h2>
                {method === 'CASH_ON_SERVICE' && (
                  <CheckCircle2 className="w-5 h-5 text-[#FF6B00]" />
                )}
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Working demo option — confirm your booking now and pay the technician directly after the work is finished.
              </p>
              <span className="inline-block mt-2 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300">
                Recommended Demo Flow
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setMethod('ONLINE_TEST')}
            className={`w-full p-5 rounded-2xl border text-left transition flex items-start gap-4 ${
              method === 'ONLINE_TEST'
                ? 'bg-[#FF6B00]/12 border-[#FF6B00]'
                : 'bg-[#1A1A1A] border-[#333333] hover:border-[#FF6B00]/50'
            }`}
          >
            <div className="w-12 h-12 rounded-xl bg-sky-500/15 text-sky-400 flex items-center justify-center shrink-0">
              <CreditCard className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-white">
                  Online Payment (Test Mode)
                </h2>
                {method === 'ONLINE_TEST' && (
                  <CheckCircle2 className="w-5 h-5 text-[#FF6B00]" />
                )}
              </div>
              <p className="text-xs text-slate-400 mt-1">
                {payConfig?.onlinePaymentConfigured
                  ? 'Razorpay test-mode keys detected. Simulated checkout without real debit.'
                  : 'Simulated Razorpay/UPI architecture — gateway keys are not configured in .env, so this records a test transaction only.'}
              </p>
              <span className="inline-block mt-2 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-300">
                Test Simulation Only
              </span>
            </div>
          </button>
        </div>

        {/* Breakdown */}
        <div className="lg:col-span-5">
          <div className="fm-card p-6 space-y-4">
            <h3 className="text-lg font-bold text-white">Cost Breakdown</h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-slate-300">
                <span>Service ({booking.service.name})</span>
                <span>{formatINR(booking.serviceCharge)}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Visit / Inspection Fee</span>
                <span>{formatINR(booking.visitCharge)}</span>
              </div>
              {booking.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Promo Discount</span>
                  <span>-{formatINR(booking.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-400">
                <span>GST</span>
                <span>{formatINR(booking.taxAmount)}</span>
              </div>
              <div className="flex justify-between text-xl font-extrabold text-white border-t border-[#262626] pt-3">
                <span>Total</span>
                <span className="text-[#FF6B00]">{formatINR(booking.totalAmount)}</span>
              </div>
            </div>

            <button
              type="button"
              disabled={processing}
              onClick={handleConfirm}
              className="fm-btn-primary w-full !py-3.5 text-sm"
            >
              {processing
                ? 'Processing...'
                : method === 'CASH_ON_SERVICE'
                ? 'Confirm Cash on Service'
                : 'Simulate Test-Mode Checkout'}
              <ArrowRight className="w-4 h-4" />
            </button>

            <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1">
              <Lock className="w-3 h-3" />
              No real card or UPI credentials requested
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

