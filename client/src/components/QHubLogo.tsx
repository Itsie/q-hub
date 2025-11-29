interface QHubLogoProps {
  className?: string;
  showText?: boolean;
}

export function QHubLogo({ className = "", showText = true }: QHubLogoProps) {
  const logo = (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" className="w-32 h-32">
      {/* Outer dark blue 3D cube frame */}
      {/* Top face of outer cube */}
      <path 
        d="M100,10 L180,55 L100,100 L20,55 Z" 
        fill="#1a3a5c"
      />
      {/* Left face of outer cube */}
      <path 
        d="M20,55 L100,100 L100,190 L20,145 Z" 
        fill="#0d2840"
      />
      {/* Right face of outer cube */}
      <path 
        d="M100,100 L180,55 L180,145 L100,190 Z" 
        fill="#15304d"
      />
      
      {/* Neon green Q shape - outer ring */}
      {/* Top of Q ring */}
      <path 
        d="M100,25 L160,60 L100,95 L40,60 Z" 
        fill="#c8f520"
      />
      {/* Left side of Q ring */}
      <path 
        d="M40,60 L100,95 L100,160 L40,125 Z" 
        fill="#a8d810"
      />
      {/* Right side of Q ring */}
      <path 
        d="M100,95 L160,60 L160,125 L100,160 Z" 
        fill="#b8e818"
      />
      
      {/* Inner hexagonal hole - dark blue */}
      {/* Top of inner hex */}
      <path 
        d="M100,50 L135,70 L100,90 L65,70 Z" 
        fill="#0d2840"
      />
      {/* Left of inner hex */}
      <path 
        d="M65,70 L100,90 L100,130 L65,110 Z" 
        fill="#081c30"
      />
      {/* Right of inner hex */}
      <path 
        d="M100,90 L135,70 L135,110 L100,130 Z" 
        fill="#0a2238"
      />
      
      {/* Small neon cube in center */}
      {/* Top of small cube */}
      <path 
        d="M100,60 L120,72 L100,84 L80,72 Z" 
        fill="#d4ff30"
      />
      {/* Left of small cube */}
      <path 
        d="M80,72 L100,84 L100,108 L80,96 Z" 
        fill="#a8d810"
      />
      {/* Right of small cube */}
      <path 
        d="M100,84 L120,72 L120,96 L100,108 Z" 
        fill="#b8e818"
      />
      
      {/* Q tail extending bottom right */}
      <path 
        d="M115,140 L155,118 L155,150 L145,155 L145,145 L125,157 L115,152 Z" 
        fill="#c8f520"
      />
      <path 
        d="M125,157 L145,145 L145,155 L155,150 L155,165 L125,182 Z" 
        fill="#a8d810"
      />
      <path 
        d="M145,155 L165,143 L165,158 L145,170 Z" 
        fill="#b8e818"
      />
    </svg>
  );

  if (showText) {
    return (
      <div className={`flex flex-col items-center gap-3 ${className}`}>
        {logo}
        <div className="text-center">
          <h1 className="text-xl font-bold text-foreground tracking-tight">Q-Hub</h1>
          <p className="text-[9px] text-muted-foreground tracking-widest uppercase">Qualifikationsmanagement</p>
        </div>
      </div>
    );
  }

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" className={className}>
      {/* Outer dark blue 3D cube frame */}
      <path d="M100,10 L180,55 L100,100 L20,55 Z" fill="#1a3a5c"/>
      <path d="M20,55 L100,100 L100,190 L20,145 Z" fill="#0d2840"/>
      <path d="M100,100 L180,55 L180,145 L100,190 Z" fill="#15304d"/>
      
      {/* Neon green Q shape */}
      <path d="M100,25 L160,60 L100,95 L40,60 Z" fill="#c8f520"/>
      <path d="M40,60 L100,95 L100,160 L40,125 Z" fill="#a8d810"/>
      <path d="M100,95 L160,60 L160,125 L100,160 Z" fill="#b8e818"/>
      
      {/* Inner hexagonal hole */}
      <path d="M100,50 L135,70 L100,90 L65,70 Z" fill="#0d2840"/>
      <path d="M65,70 L100,90 L100,130 L65,110 Z" fill="#081c30"/>
      <path d="M100,90 L135,70 L135,110 L100,130 Z" fill="#0a2238"/>
      
      {/* Small neon cube in center */}
      <path d="M100,60 L120,72 L100,84 L80,72 Z" fill="#d4ff30"/>
      <path d="M80,72 L100,84 L100,108 L80,96 Z" fill="#a8d810"/>
      <path d="M100,84 L120,72 L120,96 L100,108 Z" fill="#b8e818"/>
      
      {/* Q tail */}
      <path d="M115,140 L155,118 L155,150 L145,155 L145,145 L125,157 L115,152 Z" fill="#c8f520"/>
      <path d="M125,157 L145,145 L145,155 L155,150 L155,165 L125,182 Z" fill="#a8d810"/>
      <path d="M145,155 L165,143 L165,158 L145,170 Z" fill="#b8e818"/>
    </svg>
  );
}
