import React from "react";

interface PravahaLogoProps {
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  showText?: boolean;
  className?: string;
}

const SIZES = {
  xs: { icon: 24, text: 14, gap: 6 },
  sm: { icon: 32, text: 16, gap: 8 },
  md: { icon: 40, text: 20, gap: 10 },
  lg: { icon: 52, text: 24, gap: 12 },
  xl: { icon: 64, text: 32, gap: 14 },
};

export const PravahaLogoIcon = ({ size = 40, className = "" }: { size?: number; className?: string }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    {/* Background with rounded corners */}
    <rect x="2" y="2" width="60" height="60" rx="12" fill="#FFFFFF" stroke="#1A1A1A" strokeWidth="3" />
    
    {/* Growth chart bars */}
    <rect x="14" y="40" width="6" height="12" rx="1" fill="#E0E7FF" stroke="#1A1A1A" strokeWidth="1.5" />
    <rect x="24" y="32" width="6" height="20" rx="1" fill="#C7D2FE" stroke="#1A1A1A" strokeWidth="1.5" />
    <rect x="34" y="24" width="6" height="28" rx="1" fill="#A5B4FC" stroke="#1A1A1A" strokeWidth="1.5" />
    <rect x="44" y="16" width="6" height="36" rx="1" fill="#6366F1" stroke="#1A1A1A" strokeWidth="1.5" />
    
    {/* AI circuit/flow indicator */}
    <circle cx="17" cy="36" r="3" fill="#6366F1" stroke="#1A1A1A" strokeWidth="1.5" />
    <circle cx="27" cy="28" r="3" fill="#6366F1" stroke="#1A1A1A" strokeWidth="1.5" />
    <circle cx="37" cy="20" r="3" fill="#6366F1" stroke="#1A1A1A" strokeWidth="1.5" />
    <path d="M17 36 L27 28 L37 20" stroke="#6366F1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    
    {/* Upward arrow indicator */}
    <path d="M47 16 L47 10 L53 10" stroke="#22C55E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M47 10 L52 15" stroke="#22C55E" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

export const PravahaLogo = ({ size = "md", showText = true, className = "" }: PravahaLogoProps) => {
  const dimensions = SIZES[size];

  return (
    <div
      className={className}
      style={{
        display: "flex",
        alignItems: "center",
        gap: `${dimensions.gap}px`,
      }}
    >
      <div
        style={{
          width: `${dimensions.icon}px`,
          height: `${dimensions.icon}px`,
          flexShrink: 0,
          boxShadow: "3px 3px 0px #1A1A1A",
          borderRadius: "12px",
        }}
      >
        <PravahaLogoIcon size={dimensions.icon} />
      </div>
      {showText && (
        <span
          style={{
            fontWeight: 800,
            fontSize: `${dimensions.text}px`,
            color: "#1A1A1A",
            letterSpacing: "-0.01em",
          }}
        >
          Pravaha
        </span>
      )}
    </div>
  );
};

export default PravahaLogo;
