import {
  Droplets,
  Zap,
  Wind,
  Hammer,
  PaintRoller,
  Sparkles,
  Wrench,
  Filter,
  Bug,
  Settings2,
} from 'lucide-react';

const ICON_MAP = {
  Droplets,
  Zap,
  Wind,
  Hammer,
  PaintRoller,
  Sparkles,
  Wrench,
  Filter,
  Bug,
  Settings2,
} as const;

export function ServiceIcon({
  name,
  className = 'w-5 h-5',
}: {
  name?: string;
  className?: string;
}) {
  const Icon =
    ICON_MAP[(name as keyof typeof ICON_MAP) || 'Wrench'] || Wrench;
  return <Icon className={className} />;
}

