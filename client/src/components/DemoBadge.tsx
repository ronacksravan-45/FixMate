import { Info } from 'lucide-react';

export function DemoBadge({
  label = 'Demo Data',
  className = '',
}: {
  label?: string;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-amber-500/15 text-amber-300 border border-amber-500/30 ${className}`}
      title="Sample demonstration record — not a real-world verified entity"
    >
      <Info className="w-2.5 h-2.5" />
      {label}
    </span>
  );
}

