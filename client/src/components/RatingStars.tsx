import { Star } from 'lucide-react';

export function RatingStars({
  rating,
  size = 'sm',
  interactive = false,
  onChange,
}: {
  rating: number;
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  onChange?: (val: number) => void;
}) {
  const dim = size === 'lg' ? 'w-7 h-7' : size === 'md' ? 'w-5 h-5' : 'w-3.5 h-3.5';

  return (
    <div className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(rating);
        if (interactive) {
          return (
            <button
              key={star}
              type="button"
              onClick={() => onChange?.(star)}
              className="p-0.5 hover:scale-110 transition"
              aria-label={`Rate ${star} out of 5`}
            >
              <Star
                className={`${dim} ${
                  filled ? 'fill-[#FF6B00] text-[#FF6B00]' : 'text-slate-600'
                }`}
              />
            </button>
          );
        }
        return (
          <Star
            key={star}
            className={`${dim} ${
              filled ? 'fill-[#FF6B00] text-[#FF6B00]' : 'text-slate-700'
            }`}
          />
        );
      })}
    </div>
  );
}

