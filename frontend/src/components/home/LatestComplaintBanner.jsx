import React, { useState, useEffect } from 'react';

export default function LatestComplaintBanner() {
  const [complaint, setComplaint] = useState(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const infoStr = localStorage.getItem('userInfo');
    const info = infoStr ? JSON.parse(infoStr) : null;
    const token = info ? (info.token || info.accessToken) : null;

    const headers = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    fetch(`${import.meta.env.VITE_API_URL}/api/complaints`, { headers })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          const latest = data
            .filter(c => c.status !== 'resolved' && c.status !== 'dismissed')
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
          if (latest) {
            setComplaint(latest);
          }
        }
      })
      .catch(err => console.error('Failed to fetch latest complaint:', err));
  }, []);

  if (!complaint || dismissed) return null;

  return (
    <div className="w-full bg-gradient-to-r from-amber-500 via-amber-400 to-orange-400 text-red-950 relative overflow-hidden">
      {/* Add right padding to inner container so scrolling text doesn't overlap the absolute close button */}
      <div className="max-w-container-max mx-auto px-gutter flex items-center gap-md py-xs pr-10">
        
        {/* Attention Icon */}
        <div className="flex items-center gap-xs shrink-0 text-red-900">
          <span className="material-symbols-outlined text-[20px] animate-pulse">warning</span>
          <span className="font-label-md text-[11px] uppercase tracking-widest font-bold">Latest Alert</span>
        </div>

        {/* Separator */}
        <div className="w-px h-5 bg-red-900/30 shrink-0"></div>

        {/* Seamless scrolling - two copies with w-max to prevent stretching and jumping */}
        <div className="flex-1 overflow-hidden">
          <div className="flex whitespace-nowrap w-max animate-marquee">
            <span className="inline-flex items-center gap-sm px-xl text-[13px] uppercase font-bold text-red-955">
              <span>{complaint.title}</span>
              <span className="opacity-50">—</span>
              <span className="font-semibold opacity-90">{complaint.description?.slice(0, 120)}{complaint.description?.length > 120 ? '...' : ''}</span>
            </span>
            <div className="w-[60vw] shrink-0"></div>
            <span className="inline-flex items-center gap-sm px-xl text-[13px] uppercase font-bold text-red-955">
              <span>{complaint.title}</span>
              <span className="opacity-50">—</span>
              <span className="font-semibold opacity-90">{complaint.description?.slice(0, 120)}{complaint.description?.length > 120 ? '...' : ''}</span>
            </span>
            <div className="w-[60vw] shrink-0"></div>
          </div>
        </div>

        {/* Close button - absolute positioned to the far right */}
        <button 
          onClick={() => setDismissed(true)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-red-950/60 hover:text-red-950 transition-colors cursor-pointer border-none bg-transparent p-0 flex items-center z-10"
          aria-label="Dismiss alert"
        >
          <span className="material-symbols-outlined text-[18px]">close</span>
        </button>
      </div>
    </div>
  );
}
