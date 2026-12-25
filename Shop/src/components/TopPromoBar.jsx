import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, X, Sparkles } from 'lucide-react';
import { BASE_URL } from '../utils/constants';

const TopPromoBar = () => {
  const [bars, setBars] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const response = await fetch(`${BASE_URL}/shop/marketing/promo-bars`, { cache: 'no-store' });
        if (!response.ok) throw new Error('Unable to load announcements');
        const { data } = await response.json();
        if (active) setBars((Array.isArray(data) ? data : []).filter(bar => bar?.isActive !== false && bar?.text));
      } catch {
        if (active) setBars([]);
      }
    };
    refresh();
    window.addEventListener('focus', refresh);
    const timer = setInterval(refresh, 30000);
    return () => { active = false; clearInterval(timer); window.removeEventListener('focus', refresh); };
  }, []);

  // Auto rotate if multiple active bars
  useEffect(() => {
    if (bars.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % bars.length);
    }, 5500);
    return () => clearInterval(interval);
  }, [bars.length]);

  if (isDismissed || bars.length === 0) return null;

  const current = bars[currentIndex % bars.length] || bars[0];
  const bgStyle = current.bgColor || '#DD1215';
  const textStyle = current.textColor || '#ffffff';

  const handleBarClick = () => {
    if (current.link) {
      if (current.link.startsWith('http')) {
        window.location.href = current.link;
      } else {
        window.location.pathname = current.link;
      }
    }
  };

  return (
    <aside
      role="banner"
      aria-label="Promotional Announcement"
      style={{ backgroundColor: bgStyle, color: textStyle }}
      className="relative z-50 w-full transition-colors duration-500 text-xs sm:text-sm font-medium tracking-wide shadow-sm select-none"
    >
      <div className="w-full max-w-[1200px] mx-auto px-4 md:px-12 py-2 flex items-center justify-between min-h-[36px]">
        {/* Previous Button (if multiple) */}
        {bars.length > 1 ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setCurrentIndex((prev) => (prev - 1 + bars.length) % bars.length);
            }}
            className="p-1 rounded hover:bg-black/20 text-current transition shrink-0 cursor-pointer"
            aria-label="Previous announcement"
          >
            <ChevronLeft size={16} />
          </button>
        ) : (
          <div className="w-4 shrink-0" />
        )}

        {/* Announcement Message Content */}
        <div
          onClick={handleBarClick}
          className={`flex-1 text-center px-2 sm:px-4 cursor-pointer hover:underline flex items-center justify-center gap-2 overflow-hidden transition-all duration-300`}
        >
          <Sparkles size={14} className="shrink-0 opacity-80 hidden sm:inline" />
          <span className="truncate font-semibold tracking-wide uppercase text-[11px] sm:text-xs">
            {current.text}
          </span>
          {bars.length > 1 && (
            <span className="hidden md:inline-block ml-2 text-[10px] px-1.5 py-0.2 rounded-full bg-black/25 opacity-80 shrink-0 font-mono">
              {currentIndex + 1}/{bars.length}
            </span>
          )}
        </div>

        {/* Controls: Next Button + Dismiss X */}
        <div className="flex items-center gap-1 shrink-0">
          {bars.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setCurrentIndex((prev) => (prev + 1) % bars.length);
              }}
              className="p-1 rounded hover:bg-black/20 text-current transition cursor-pointer"
              aria-label="Next announcement"
            >
              <ChevronRight size={16} />
            </button>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsDismissed(true);
            }}
            className="p-1 rounded hover:bg-black/20 text-current transition cursor-pointer ml-1 opacity-70 hover:opacity-100"
            aria-label="Dismiss announcement"
          >
            <X size={15} />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default TopPromoBar;
