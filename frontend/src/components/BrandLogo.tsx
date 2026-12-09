import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  subtitle?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showText = true,
  subtitle = 'Model Routing & FinOps',
}) => {
  const boxSize =
    size === 'lg' ? 'w-12 h-12 rounded-xl' : size === 'sm' ? 'w-8 h-8 rounded-lg' : 'w-10 h-10 rounded-xl';
  const svgSize = size === 'lg' ? 24 : size === 'sm' ? 16 : 20;

  return (
    <div className="flex items-center gap-3 overflow-hidden">
      <div
        className={`${boxSize} bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0`}
      >
        <svg
          width={svgSize}
          height={svgSize}
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M12 2.5L20.5 7.25V16.75L12 21.5L3.5 16.75V7.25L12 2.5Z"
            stroke="#047857"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M12 7.5L16.5 12L12 16.5L7.5 12L12 7.5Z"
            fill="#059669"
            fillOpacity="0.16"
            stroke="#059669"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="1.6" fill="#047857" />
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col leading-tight">
          <span className="font-bold text-base tracking-tight text-zinc-900">
            Opti<span className="text-emerald-700">Model</span>
          </span>
          {subtitle && (
            <span className="text-[10px] text-zinc-500 font-medium tracking-wider uppercase">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
