import logoImage from "@assets/logo_1764450139932.png";

interface QHubLogoProps {
  className?: string;
  showText?: boolean;
}

export function QHubLogo({ className = "", showText = true }: QHubLogoProps) {
  if (showText) {
    return (
      <div className={`flex flex-col items-center gap-3 ${className}`}>
        <img 
          src={logoImage} 
          alt="Q-Hub Logo" 
          className="w-16 h-16 object-contain"
        />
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
    <img 
      src={logoImage} 
      alt="Q-Hub Logo" 
      className={className}
    />
  );
}
