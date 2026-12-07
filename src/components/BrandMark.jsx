import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { BRAND_LOGO_URL } from '@/lib/brand';

export default function BrandMark({ compact = false }) {
  return (
    <Link to="/" className="flex items-center" aria-label="staxcraft studio home">
      <img
        src={BRAND_LOGO_URL}
        alt="staxcraft studio"
        className={cn(
          'w-auto shrink-0',
          compact ? 'h-9' : 'h-11',
          'rounded-[10px] dark:[filter:invert(1)_hue-rotate(180deg)]',
        )}
      />
    </Link>
  );
}
