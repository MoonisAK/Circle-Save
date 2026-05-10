import { Info } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/utils/cn';

export default function TooltipInfo({ content, className }) {
  const [show, setShow] = useState(false);

  return (
    <div className="relative inline-flex">
      <button
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
        onClick={() => setShow(!show)}
        className={cn('text-text-muted hover:text-primary transition-colors', className)}
        type="button"
      >
        <Info className="w-4 h-4" />
      </button>
      {show && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-text-primary text-white text-xs rounded-lg shadow-lg max-w-[220px] z-50 whitespace-normal">
          {content}
          <div className="absolute top-full left-1/2 -translate-x-1/2 w-2 h-2 bg-text-primary rotate-45 -mt-1" />
        </div>
      )}
    </div>
  );
}
