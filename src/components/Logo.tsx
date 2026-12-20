import React from 'react';

export const Logo: React.FC<{ dark?: boolean; subtitle?: string }> = ({ dark = false, subtitle }) => (
  <div className="flex items-center gap-2.5 select-none">
    <svg width="32" height="32" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <path
        d="M18 2C11.373 2 6 7.373 6 14c0 8.5 12 20 12 20s12-11.5 12-20c0-6.627-5.373-12-12-12z"
        fill="#1E6BFF"
      />
      <rect x="11.5" y="9" width="13" height="10" rx="2" fill="#ffffff" />
      <text
        x="18"
        y="17.2"
        textAnchor="middle"
        fill="#1E6BFF"
        fontSize="10"
        fontWeight="800"
        fontFamily="Inter, sans-serif"
      >
        P
      </text>
    </svg>
    <div className="leading-tight">
      <div className={`font-bold tracking-tight text-lg ${dark ? 'text-white' : 'text-[#0F1B2D]'}`}>
        ParkWise
      </div>
      {subtitle && (
        <div className={`text-[11px] font-medium -mt-0.5 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
          {subtitle}
        </div>
      )}
    </div>
  </div>
);
