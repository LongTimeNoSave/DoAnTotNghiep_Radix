import { useUI } from '../../context/UIContext';

export const RadixLogo = ({ size = 36, darkText = false, showSubtitle = true }) => {
  const ui = useUI();
  const useLightInk = darkText || ui?.isDark;
  return (
    <div className="flex items-center gap-2.5 flex-shrink-0">
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        aria-hidden="true"
        className="flex-shrink-0"
      >
        <path
          d="M 20 28 A 38 38 0 0 0 20 72"
          stroke="#0D9488"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M 80 28 A 38 38 0 0 1 80 72"
          stroke="#0D9488"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M 32 38 A 22 22 0 0 0 32 62"
          stroke="#1D4ED8"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M 68 38 A 22 22 0 0 1 68 62"
          stroke="#1D4ED8"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <line
          x1="30"
          y1="30"
          x2="70"
          y2="70"
          stroke={useLightInk ? '#60A5FA' : '#1D4ED8'}
          strokeWidth="7.5"
          strokeLinecap="round"
        />
        <line
          x1="70"
          y1="30"
          x2="30"
          y2="70"
          stroke={useLightInk ? '#60A5FA' : '#1D4ED8'}
          strokeWidth="7.5"
          strokeLinecap="round"
        />
        <circle
          cx="50"
          cy="50"
          r="7.5"
          fill="#0D9488"
          stroke={useLightInk ? '#0F172A' : '#FFFFFF'}
          strokeWidth="2.5"
        />
      </svg>

      <div>
        <div className="flex items-center gap-1.5 leading-none">
          <span
            className={`text-lg font-headline font-extrabold tracking-tight ${
              useLightInk ? 'text-white' : 'text-slate-900'
            }`}
          >
            RADI<span className="text-teal-500">X</span>
          </span>
          <span
            className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
              useLightInk
                ? 'bg-teal-500/20 text-teal-300'
                : 'bg-teal-50 text-teal-700 border border-teal-200/70'
            }`}
          >
            Đà Nẵng
          </span>
        </div>
        {showSubtitle && (
          <p
            className={`text-[10px] hidden sm:block leading-none mt-1 ${
              useLightInk ? 'text-slate-400' : 'text-slate-500'
            }`}
          >
            Điều phối thợ tại nhà 15–30 phút
          </p>
        )}
      </div>
    </div>
  );
};
