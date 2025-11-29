interface QHubLogoProps {
  className?: string;
  showText?: boolean;
}

export function QHubLogo({ className = "", showText = true }: QHubLogoProps) {
  const logo = (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 210" className="w-36 h-36">
      <defs>
        <linearGradient id="greenTopFace" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e4ff55"/>
          <stop offset="100%" stopColor="#c8f520"/>
        </linearGradient>
        <linearGradient id="greenLeftFace" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#9cc800"/>
          <stop offset="100%" stopColor="#88b000"/>
        </linearGradient>
        <linearGradient id="greenRightFace" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#d0f030"/>
          <stop offset="100%" stopColor="#b8e010"/>
        </linearGradient>
        <linearGradient id="blueTop" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2a5a80"/>
          <stop offset="100%" stopColor="#1e4a6d"/>
        </linearGradient>
      </defs>
      
      {/* Outer dark blue 3D cube frame */}
      <path d="M100,5 L190,50 L100,95 L10,50 Z" fill="url(#blueTop)"/>
      <path d="M10,50 L100,95 L100,195 L10,150 Z" fill="#0d2840"/>
      <path d="M100,95 L190,50 L190,150 L100,195 Z" fill="#163a55"/>
      
      {/* Green Q - hexagonal outer ring */}
      {/* Top face of Q ring */}
      <path d="M100,25 L155,55 L100,85 L45,55 Z" fill="url(#greenTopFace)"/>
      {/* Left face of Q ring */}
      <path d="M45,55 L100,85 L100,150 L45,120 Z" fill="url(#greenLeftFace)"/>
      {/* Right face of Q ring */}
      <path d="M100,85 L155,55 L155,120 L100,150 Z" fill="url(#greenRightFace)"/>
      
      {/* Inner hexagonal hole (dark blue) */}
      <path d="M100,48 L132,66 L100,84 L68,66 Z" fill="#0a1e30"/>
      <path d="M68,66 L100,84 L100,122 L68,104 Z" fill="#061520"/>
      <path d="M100,84 L132,66 L132,104 L100,122 Z" fill="#081a28"/>
      
      {/* Small neon cube floating in center */}
      <path d="M100,52 L122,64 L100,76 L78,64 Z" fill="#e8ff60"/>
      <path d="M78,64 L100,76 L100,100 L78,88 Z" fill="#9cc800"/>
      <path d="M100,76 L122,64 L122,88 L100,100 Z" fill="#c0e820"/>
      
      {/* Q tail - step pattern going down-right */}
      {/* First step - connects to ring */}
      <path d="M115,135 L140,120 L140,140 L115,155 Z" fill="url(#greenTopFace)"/>
      <path d="M115,155 L140,140 L140,160 L115,175 Z" fill="url(#greenLeftFace)"/>
      
      {/* Second step - extends further right */}
      <path d="M140,140 L165,125 L165,145 L140,160 Z" fill="url(#greenTopFace)"/>
      <path d="M140,160 L165,145 L165,175 L140,190 Z" fill="url(#greenLeftFace)"/>
      <path d="M165,145 L180,137 L180,167 L165,175 Z" fill="url(#greenRightFace)"/>
    </svg>
  );

  if (showText) {
    return (
      <div className={`flex flex-col items-center gap-3 ${className}`}>
        {logo}
        <div className="text-center space-y-0.5">
          <h1 className="text-2xl font-bold text-foreground tracking-tight">
            Q-Hub
          </h1>
          <p className="text-sm text-muted-foreground tracking-wide">
            Qualifikationsmanagement
          </p>
        </div>
      </div>
    );
  }

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 210" className={className}>
      <defs>
        <linearGradient id="greenTopFace2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e4ff55"/>
          <stop offset="100%" stopColor="#c8f520"/>
        </linearGradient>
        <linearGradient id="greenLeftFace2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#9cc800"/>
          <stop offset="100%" stopColor="#88b000"/>
        </linearGradient>
        <linearGradient id="greenRightFace2" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#d0f030"/>
          <stop offset="100%" stopColor="#b8e010"/>
        </linearGradient>
        <linearGradient id="blueTop2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2a5a80"/>
          <stop offset="100%" stopColor="#1e4a6d"/>
        </linearGradient>
      </defs>
      
      <path d="M100,5 L190,50 L100,95 L10,50 Z" fill="url(#blueTop2)"/>
      <path d="M10,50 L100,95 L100,195 L10,150 Z" fill="#0d2840"/>
      <path d="M100,95 L190,50 L190,150 L100,195 Z" fill="#163a55"/>
      
      <path d="M100,25 L155,55 L100,85 L45,55 Z" fill="url(#greenTopFace2)"/>
      <path d="M45,55 L100,85 L100,150 L45,120 Z" fill="url(#greenLeftFace2)"/>
      <path d="M100,85 L155,55 L155,120 L100,150 Z" fill="url(#greenRightFace2)"/>
      
      <path d="M100,48 L132,66 L100,84 L68,66 Z" fill="#0a1e30"/>
      <path d="M68,66 L100,84 L100,122 L68,104 Z" fill="#061520"/>
      <path d="M100,84 L132,66 L132,104 L100,122 Z" fill="#081a28"/>
      
      <path d="M100,52 L122,64 L100,76 L78,64 Z" fill="#e8ff60"/>
      <path d="M78,64 L100,76 L100,100 L78,88 Z" fill="#9cc800"/>
      <path d="M100,76 L122,64 L122,88 L100,100 Z" fill="#c0e820"/>
      
      <path d="M115,135 L140,120 L140,140 L115,155 Z" fill="url(#greenTopFace2)"/>
      <path d="M115,155 L140,140 L140,160 L115,175 Z" fill="url(#greenLeftFace2)"/>
      
      <path d="M140,140 L165,125 L165,145 L140,160 Z" fill="url(#greenTopFace2)"/>
      <path d="M140,160 L165,145 L165,175 L140,190 Z" fill="url(#greenLeftFace2)"/>
      <path d="M165,145 L180,137 L180,167 L165,175 Z" fill="url(#greenRightFace2)"/>
    </svg>
  );
}
