import logoImage from "@assets/Group_1_(1)_1773737183175.png";

interface QHubLogoProps {
  className?: string;
  showText?: boolean;
}

export function QHubLogo({ className = "", showText = true }: QHubLogoProps) {
  if (showText) {
    return (
      <div className={`flex flex-col items-center gap-2 ${className}`}>
        <img
          src={logoImage}
          alt="Q-Hub Logo"
          className="w-36 h-auto object-contain rounded-md"
        />
        <p className="text-xs text-muted-foreground tracking-wider uppercase">
          Qualifikationsmanagement
        </p>
      </div>
    );
  }

  return (
    <img
      src={logoImage}
      alt="Q-Hub Logo"
      className={`object-contain rounded-md ${className}`}
    />
  );
}
