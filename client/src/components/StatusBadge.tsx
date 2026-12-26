import { Check } from 'lucide-react';
import { BOOKING_TIMELINE } from '../constants';

const STATUS_STYLES: Record<string, string> = {
  Pending: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Confirmed: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  'Technician Assigned': 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  'On The Way': 'bg-orange-500/15 text-[#FF9B52] border-[#FF6B00]/40',
  'Service Started': 'bg-purple-500/15 text-purple-300 border-purple-500/30',
  Completed: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Cancelled: 'bg-red-500/15 text-red-300 border-red-500/30',
  APPROVED: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  PENDING: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  REJECTED: 'bg-red-500/15 text-red-300 border-red-500/30',
  DEMO_CONFIRMED: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  PAID_TEST: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
};

export function StatusBadge({ status }: { status: string }) {
  const style =
    STATUS_STYLES[status] || 'bg-slate-500/15 text-slate-300 border-slate-500/30';
  const label = status.replace(/_/g, ' ');
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border whitespace-nowrap ${style}`}
    >
      {label}
    </span>
  );
}

export function BookingTimeline({ currentStatus }: { currentStatus: string }) {
  if (currentStatus === 'Cancelled') {
    return (
      <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-sm text-red-200">
        This booking was cancelled. You can schedule a new service anytime.
      </div>
    );
  }

  const currentIdx = BOOKING_TIMELINE.indexOf(
    currentStatus as (typeof BOOKING_TIMELINE)[number]
  );

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      {BOOKING_TIMELINE.map((step, idx) => {
        const done = idx < currentIdx;
        const active = idx === currentIdx;
        return (
          <div
            key={step}
            className={`relative p-3 rounded-xl border transition ${
              active
                ? 'bg-[#FF6B00]/15 border-[#FF6B00] text-white'
                : done
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                : 'bg-[#121212] border-[#262626] text-[#64748B]'
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  done
                    ? 'bg-emerald-500 text-black'
                    : active
                    ? 'bg-[#FF6B00] text-white'
                    : 'bg-[#262626] text-slate-400'
                }`}
              >
                {done ? <Check className="w-3.5 h-3.5" /> : idx + 1}
              </span>
            </div>
            <p className="text-xs font-semibold leading-tight">{step}</p>
          </div>
        );
      })}
    </div>
  );
}

