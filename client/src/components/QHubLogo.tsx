interface QHubLogoProps {
  className?: string;
  showText?: boolean;
}

export function QHubLogo({ className = "", showText = true }: QHubLogoProps) {
  if (showText) {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 100" className={className}>
        <g transform="translate(10, 10) scale(0.7)">
          <path fill="#001e50" opacity="0.9" d="M50,0 L100,25 L50,50 L0,25 Z"/>
          <path fill="#001e50" d="M0,25 L50,50 L50,100 L0,75 Z"/>
          <path fill="#001e50" opacity="0.8" d="M50,50 L100,25 L100,65 L80,75 L80,60 L50,75 Z"/>
          <path fill="#ccff00" d="M50,75 L80,60 L80,90 L50,105 Z"/>
          <path fill="#ccff00" opacity="0.7" d="M80,60 L110,45 L110,75 L80,90 Z"/>
          <path fill="#ccff00" opacity="0.5" d="M50,75 L80,60 L110,45 L80,60 Z"/>
        </g>
        <text x="95" y="48" fontSize="36" className="fill-foreground" fontFamily="'Segoe UI', Roboto, Helvetica, Arial, sans-serif" fontWeight="700">Q-Hub</text>
        <text x="96" y="70" fontSize="10" className="fill-muted-foreground" fontFamily="'Segoe UI', Roboto, Helvetica, Arial, sans-serif" fontWeight="400" letterSpacing="0.5px">QUALIFIKATIONSMANAGEMENT</text>
      </svg>
    );
  }

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" className={className}>
      <g transform="translate(10, 10)">
        <path fill="#001e50" opacity="0.9" d="M50,0 L100,25 L50,50 L0,25 Z"/>
        <path fill="#001e50" d="M0,25 L50,50 L50,100 L0,75 Z"/>
        <path fill="#001e50" opacity="0.8" d="M50,50 L100,25 L100,65 L80,75 L80,60 L50,75 Z"/>
        <path fill="#ccff00" d="M50,75 L80,60 L80,90 L50,105 Z"/>
        <path fill="#ccff00" opacity="0.7" d="M80,60 L110,45 L110,75 L80,90 Z"/>
        <path fill="#ccff00" opacity="0.5" d="M50,75 L80,60 L110,45 L80,60 Z"/>
      </g>
    </svg>
  );
}
