interface TourScenicArtworkProps {
  variant: string;
  alt: string;
  className?: string;
}

export function TourScenicArtwork({ variant, alt, className = '' }: TourScenicArtworkProps) {
  if (variant === 'madhya-pradesh') {
    return (
      <svg
        viewBox="0 0 800 600"
        preserveAspectRatio="xMidYMid slice"
        className={className}
        role="img"
        aria-label={alt}
      >
        <defs>
          <linearGradient id="mp-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2E294E" />
            <stop offset="48%" stopColor="#C97B63" />
            <stop offset="100%" stopColor="#F4C983" />
          </linearGradient>
          <linearGradient id="mp-river" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D99B66" />
            <stop offset="100%" stopColor="#5C4D58" />
          </linearGradient>
        </defs>
        <rect width="800" height="600" fill="url(#mp-sky)" />
        {/* Warm Rising Sun */}
        <circle cx="560" cy="245" r="76" fill="#FFF0C2" opacity="0.88" />
        <circle cx="560" cy="245" r="115" fill="#FBE19C" opacity="0.24" />
        {/* Distant Vindhya Hills */}
        <path d="M0 355 Q160 285 340 330 T700 300 L800 320 L800 410 L0 410 Z" fill="#6D4C5A" opacity="0.65" />
        <path d="M0 375 Q220 330 430 365 T800 350 L800 420 L0 420 Z" fill="#463744" opacity="0.85" />
        {/* Khajuraho & Orchha Sandstone Shikhara Spires */}
        <g fill="#2B2129">
          {/* Main Temple Shikhara */}
          <path d="M165 405 L185 255 L202 185 L218 148 L234 185 L251 255 L271 405 Z" />
          <path d="M196 405 L208 265 L218 220 L228 265 L240 405 Z" fill="#3D2E3A" />
          <rect x="215" y="128" width="6" height="24" />
          <circle cx="218" cy="126" r="6" />
          {/* Secondary Pavilions / Chhatris */}
          <path d="M98 405 L108 320 L124 282 L140 320 L150 405 Z" />
          <path d="M276 405 L286 305 L302 268 L318 305 L328 405 Z" />
          <rect x="88" y="395" width="265" height="24" />
          {/* Sandstone Archway */}
          <rect x="342" y="340" width="90" height="72" />
          <path d="M358 340 Q387 308 416 340 Z" />
        </g>
        {/* Betwa River Reflection */}
        <rect x="0" y="412" width="800" height="188" fill="url(#mp-river)" />
        <path d="M165 412 L271 412 L252 540 L185 540 Z" fill="#2B2129" opacity="0.28" />
        <ellipse cx="560" cy="465" rx="68" ry="12" fill="#FFF0C2" opacity="0.38" />
        <ellipse cx="560" cy="510" rx="102" ry="10" fill="#FFF0C2" opacity="0.22" />
        {/* Foreground Bandhavgarh Sal Forest Silhouette */}
        <path d="M590 420 Q625 320 660 420 Q695 290 735 420 Q765 340 800 415 L800 600 L560 600 Z" fill="#1E1B24" opacity="0.92" />
        <path d="M0 535 Q180 510 380 555 T800 540 L800 600 L0 600 Z" fill="#17141C" />
      </svg>
    );
  }

  if (variant === 'coastal-konkan') {
    return (
      <svg
        viewBox="0 0 800 600"
        preserveAspectRatio="xMidYMid slice"
        className={className}
        role="img"
        aria-label={alt}
      >
        <defs>
          <linearGradient id="konkan-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1D4E6B" />
            <stop offset="52%" stopColor="#5AA3B5" />
            <stop offset="100%" stopColor="#F5D7A1" />
          </linearGradient>
          <linearGradient id="konkan-sea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0E7490" />
            <stop offset="100%" stopColor="#0F4C5C" />
          </linearGradient>
        </defs>
        <rect width="800" height="600" fill="url(#konkan-sky)" />
        <circle cx="620" cy="215" r="56" fill="#FFF4D2" opacity="0.9" />
        {/* Distant Headland */}
        <path d="M0 325 Q180 285 330 335 L460 350 L0 350 Z" fill="#3C5A68" opacity="0.65" />
        {/* Arabian Sea */}
        <rect x="0" y="345" width="800" height="255" fill="url(#konkan-sea)" />
        {/* Sun Shimmer & Surf */}
        <ellipse cx="620" cy="395" rx="85" ry="12" fill="#FDE68A" opacity="0.45" />
        <ellipse cx="620" cy="445" rx="120" ry="11" fill="#FDE68A" opacity="0.28" />
        <path d="M0 435 Q210 415 410 442 T800 430" fill="none" stroke="#E0F2FE" strokeWidth="4" opacity="0.5" />
        <path d="M80 485 Q280 465 490 492 T800 482" fill="none" stroke="#E0F2FE" strokeWidth="3" opacity="0.4" />
        {/* Laterite Red Coastal Cliff & Fort */}
        <path d="M0 310 L175 330 L245 385 L295 450 L180 555 L0 600 Z" fill="#7C3F2C" />
        <path d="M0 345 L155 362 L210 420 L140 530 L0 580 Z" fill="#5A2A1E" />
        {/* Coastal Fort Bastion & Lighthouse */}
        <rect x="64" y="275" width="76" height="44" fill="#4A251B" />
        <path d="M138 228 L156 228 L162 292 L132 292 Z" fill="#F8FAFC" />
        <rect x="135" y="216" width="24" height="14" fill="#0F766E" />
        <circle cx="147" cy="222" r="5" fill="#FEF08A" />
        {/* Curved Sandy Beach Cove */}
        <path d="M165 565 Q360 475 620 535 L800 570 L800 600 L0 600 Z" fill="#E6C391" />
        {/* Palm Silhouette on Cliff */}
        <g fill="#1F2E28">
          <path d="M46 312 Q55 245 78 195" stroke="#1F2E28" strokeWidth="8" fill="none" />
          <path d="M78 195 Q42 175 18 198 Q48 192 78 195 Z" />
          <path d="M78 195 Q70 154 96 142 Q90 170 78 195 Z" />
          <path d="M78 195 Q115 170 135 196 Q105 192 78 195 Z" />
          <path d="M78 195 Q112 206 116 234 Q95 212 78 195 Z" />
        </g>
      </svg>
    );
  }

  if (variant === 'assam') {
    return (
      <svg
        viewBox="0 0 800 600"
        preserveAspectRatio="xMidYMid slice"
        className={className}
        role="img"
        aria-label={alt}
      >
        <defs>
          <linearGradient id="assam-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1B3B36" />
            <stop offset="50%" stopColor="#4F7F6B" />
            <stop offset="100%" stopColor="#F2CE92" />
          </linearGradient>
          <linearGradient id="assam-water" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D6A96C" />
            <stop offset="100%" stopColor="#264D47" />
          </linearGradient>
        </defs>
        <rect width="800" height="600" fill="url(#assam-sky)" />
        <circle cx="400" cy="260" r="66" fill="#FFF2CC" opacity="0.86" />
        {/* Misty Eastern Himalayan Foothills */}
        <path d="M0 325 Q180 265 360 315 T740 285 L800 300 L800 375 L0 375 Z" fill="#2A534A" opacity="0.7" />
        {/* Emerald Tea Garden Terraces */}
        <path d="M0 355 Q190 318 420 358 L420 420 L0 420 Z" fill="#1F4A3D" />
        <path d="M460 345 Q640 315 800 350 L800 420 L460 420 Z" fill="#255446" />
        {/* Brahmaputra River */}
        <rect x="0" y="388" width="800" height="212" fill="url(#assam-water)" />
        <ellipse cx="400" cy="450" rx="95" ry="12" fill="#FFF2CC" opacity="0.38" />
        <ellipse cx="400" cy="495" rx="130" ry="10" fill="#FFF2CC" opacity="0.22" />
        {/* Traditional Majuli Riverboat Silhouette */}
        <g fill="#162B26">
          <path d="M235 446 Q305 462 375 444 L362 456 Q305 468 248 456 Z" />
          <path d="M275 446 L284 426 L326 426 L334 446 Z" />
        </g>
        {/* Kaziranga Tall Elephant Grass & Rhino Silhouette */}
        <path d="M0 515 Q200 488 430 532 T800 508 L800 600 L0 600 Z" fill="#142923" />
        <g fill="#10211C" transform="translate(525 468)">
          <path d="M18 46 Q20 18 52 14 Q86 10 106 24 L124 22 L134 10 L138 24 Q144 30 132 38 L118 40 L114 66 L100 66 L100 46 L52 48 L48 66 L34 66 L34 46 Z" />
        </g>
      </svg>
    );
  }

  // west-bengal
  return (
    <svg
      viewBox="0 0 800 600"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      role="img"
      aria-label={alt}
    >
      <defs>
        <linearGradient id="wb-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1E3A5F" />
          <stop offset="52%" stopColor="#58859E" />
          <stop offset="100%" stopColor="#F5D096" />
        </linearGradient>
        <linearGradient id="wb-delta" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3B6E75" />
          <stop offset="100%" stopColor="#16353B" />
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#wb-sky)" />
      <circle cx="240" cy="225" r="58" fill="#FFF3D6" opacity="0.88" />
      {/* Heritage Dome & Bridge Silhouette on Distant Hooghly Horizon */}
      <g fill="#24404E" opacity="0.78">
        <rect x="470" y="305" width="170" height="45" />
        <path d="M525 305 Q555 245 585 305 Z" />
        <rect x="552" y="255" width="6" height="18" />
        <rect x="492" y="285" width="22" height="22" />
        <rect x="596" y="285" width="22" height="22" />
      </g>
      {/* Sundarbans Estuary Waters */}
      <rect x="0" y="348" width="800" height="252" fill="url(#wb-delta)" />
      <ellipse cx="240" cy="410" rx="85" ry="11" fill="#FDE68A" opacity="0.34" />
      <ellipse cx="240" cy="462" rx="115" ry="10" fill="#FDE68A" opacity="0.2" />
      {/* Mangrove Islands */}
      <path d="M0 360 Q110 312 225 365 L0 385 Z" fill="#173832" />
      <path d="M515 385 Q655 320 800 365 L800 410 L500 410 Z" fill="#173832" />
      {/* Traditional Wooden Country Boat */}
      <g fill="#122329">
        <path d="M350 455 Q435 478 525 452 L505 468 Q435 486 368 468 Z" />
        <path d="M398 455 Q435 426 472 455 Z" />
        <line x1="510" y1="456" x2="545" y2="478" stroke="#122329" strokeWidth="4" />
      </g>
      {/* Foreground Mangrove Branches */}
      <path d="M0 505 Q175 468 355 548 L0 600 Z" fill="#0E2221" />
      <path d="M560 555 Q685 495 800 525 L800 600 L520 600 Z" fill="#0E2221" />
    </svg>
  );
}
