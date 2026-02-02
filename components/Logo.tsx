"use client";

export default function Logo() {
  return (
    <div className="flex items-center space-x-3">
      {/* Ukulele SVG - based on Kristian's uke */}
      <svg
        width="56"
        height="56"
        viewBox="-25 -25 150 150"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="flex-shrink-0"
      >
        <g transform="rotate(45, 50, 50)">
          {/* Body - figure-8 ukulele shape based on real proportions:
              Lower bout: 100%, Upper bout: 73%, Waist: 60% */}
          <path
            d="M50 41
               Q63 41 66 52
               Q68 61 62 66
               Q75 74 75 92
               Q75 108 50 108
               Q25 108 25 92
               Q25 74 38 66
               Q32 61 34 52
               Q37 41 50 41Z"
            className="fill-coral-500 stroke-coral-700"
            strokeWidth="1.5"
          />
          {/* Sound hole - in upper area of lower bout */}
          <circle
            cx="50"
            cy="77"
            r="6"
            className="fill-gray-900"
          />
          {/* Pickguard */}
          <path
            d="M58 66 C66 68 68 76 64 82 C60 80 58 72 58 66Z"
            className="fill-gray-300 dark:fill-gray-500"
          />
          {/* Neck */}
          <rect
            x="46"
            y="6"
            width="8"
            height="34"
            rx="1"
            className="fill-amber-200 stroke-amber-400"
            strokeWidth="1"
          />
          {/* Fretboard */}
          <rect
            x="47"
            y="10"
            width="6"
            height="28"
            className="fill-amber-200"
          />
          {/* Headstock */}
          <path
            d="M44 0 L56 0 L56 8 L44 8 Z"
            className="fill-amber-200 stroke-amber-400"
            strokeWidth="1"
          />
          <circle cx="50" cy="2" r="1.5" className="fill-gray-600" />
          {/* Tuning pegs */}
          <circle cx="42" cy="2" r="1.5" className="fill-gray-100 stroke-gray-400" strokeWidth="0.5" />
          <circle cx="58" cy="2" r="1.5" className="fill-gray-100 stroke-gray-400" strokeWidth="0.5" />
          <circle cx="42" cy="6" r="1.5" className="fill-gray-100 stroke-gray-400" strokeWidth="0.5" />
          <circle cx="58" cy="6" r="1.5" className="fill-gray-100 stroke-gray-400" strokeWidth="0.5" />
          {/* Strings */}
          <line x1="48" y1="8" x2="48" y2="96" stroke="#E8DCC8" strokeWidth="0.5" />
          <line x1="50" y1="8" x2="50" y2="96" stroke="#E8DCC8" strokeWidth="0.5" />
          <line x1="52" y1="8" x2="52" y2="96" stroke="#E8DCC8" strokeWidth="0.5" />
          {/* Bridge */}
          <ellipse
            cx="50"
            cy="96"
            rx="6"
            ry="2"
            className="fill-amber-200 stroke-amber-400"
            strokeWidth="0.5"
          />
          {/* Frets */}
          <line x1="47" y1="16" x2="53" y2="16" stroke="#C9A87C" strokeWidth="0.8" />
          <line x1="47" y1="22" x2="53" y2="22" stroke="#C9A87C" strokeWidth="0.8" />
          <line x1="47" y1="28" x2="53" y2="28" stroke="#C9A87C" strokeWidth="0.8" />
          <line x1="47" y1="34" x2="53" y2="34" stroke="#C9A87C" strokeWidth="0.8" />
        </g>
      </svg>

      {/* Text */}
      <div className="flex flex-col">
        <span className="text-sm font-heading text-coral-600 dark:text-coral-400 leading-tight">
          Kristian&apos;s
        </span>
        <span className="text-base font-heading text-coral-700 dark:text-white leading-tight">
          Ukulele Songbook
        </span>
      </div>
    </div>
  );
}
