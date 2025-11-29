interface QHubLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function QHubLogo({ className = "", size = "md" }: QHubLogoProps) {
  const sizeClasses = {
    sm: "h-6 w-6",
    md: "h-8 w-8",
    lg: "h-12 w-12",
  };

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="100 100 300 300"
      className={`${sizeClasses[size]} ${className}`}
    >
      <g id="gears_compass">
        <path
          className="fill-primary"
          d="M250,150 c-55.2,0-100,44.8-100,100 s44.8,100,100,100 s100-44.8,100-100 S305.2,150,250,150 z M250,330 c-44.1,0-80-35.9-80-80 s35.9-80,80-80 s80,35.9,80,80 S294.1,330,250,330 z"
        />
        <path className="fill-primary" d="M250,180 L250,140" />
        <path className="fill-primary" d="M320,180 L340,150" />
        <path className="fill-primary" d="M320,320 L340,350" />
        <path className="fill-primary" d="M250,320 L250,360" />
        <path className="fill-primary" d="M180,320 L160,350" />
        <path className="fill-primary" d="M180,180 L160,150" />
        <path className="fill-primary" d="M150,250 L120,250" />
        <path className="fill-primary" d="M350,250 L380,250" />
        <path
          className="fill-primary"
          d="M250,125 a15,15,0,1,1,15-15 a15,15,0,0,1,-15,15 z"
        />
        <path
          className="fill-primary"
          d="M375,125 a15,15,0,1,1,15-15 a15,15,0,0,1,-15,15 z"
        />
        <path
          className="fill-primary"
          d="M435,180 a15,15,0,1,1,15-15 a15,15,0,0,1,-15,15 z"
        />
        <path
          className="fill-primary"
          d="M435,320 a15,15,0,1,1,15-15 a15,15,0,0,1,-15,15 z"
        />
        <path
          className="fill-primary"
          d="M375,375 a15,15,0,1,1,15-15 a15,15,0,0,1,-15,15 z"
        />
        <path
          className="fill-primary"
          d="M125,180 a15,15,0,1,1,15-15 a15,15,0,0,1,-15,15 z"
        />
        <path
          className="fill-primary"
          d="M125,320 a15,15,0,1,1,15-15 a15,15,0,0,1,-15,15 z"
        />
        <path
          className="fill-primary"
          d="M65,250 a15,15,0,1,1,15-15 a15,15,0,0,1,-15,15 z"
        />
        <path
          className="fill-primary-foreground"
          d="M250,200 L220,280 L300,250 L250,200 z"
        />
        <path className="fill-primary" d="M220,280 L280,340 M300,250 L340,300" />
      </g>
    </svg>
  );
}
