import React from "react";

interface UnexusLogoProps {
  variant?: "full" | "icon" | "watermark";
  className?: string;
  size?: "sm" | "md" | "lg";
}

function UnexusMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Left arm of isometric hexagonal U */}
      <path
        d="M12 18L22 13V42L32 48V58L12 46.5V18Z"
        fill="var(--logo-primary)"
      />
      {/* Right arm of isometric hexagonal U */}
      <path
        d="M52 18L42 13V42L32 48V58L52 46.5V18Z"
        fill="var(--logo-secondary)"
      />
      {/* Inner bevel highlight */}
      <path
        d="M22 42L32 48L42 42L32 36.5L22 42Z"
        fill="var(--primary)"
        fillOpacity="0.18"
      />

      {/* Graduation mortarboard cap centered in upper opening */}
      <path
        d="M32 6L52 15.5L32 25L12 15.5L32 6Z"
        fill="var(--logo-primary)"
        stroke="var(--surface)"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* Cap skull base */}
      <path
        d="M22 20.5V27.5C22 30.2 26.5 32.5 32 32.5C37.5 32.5 42 30.2 42 27.5V20.5L32 25.2L22 20.5Z"
        fill="var(--logo-primary)"
        stroke="var(--surface)"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Right-side tassel */}
      <path
        d="M47 18V29"
        stroke="var(--primary)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="47" cy="30.5" r="2.2" fill="var(--primary)" />
    </svg>
  );
}

export function UnexusLogo({
  variant = "full",
  className = "",
  size = "md",
}: UnexusLogoProps) {
  if (variant === "watermark") {
    return (
      <div
        className={`pointer-events-none select-none flex flex-col items-center justify-center opacity-[0.05] ${className}`}
        aria-hidden="true"
      >
        <UnexusMark className="h-64 w-64 sm:h-80 sm:w-80" />
        <span
          dir="ltr"
          className="mt-2 font-sans text-6xl font-black tracking-[0.28em] text-[var(--logo-primary)] sm:text-8xl"
        >
          UNEXUS
        </span>
      </div>
    );
  }

  const iconSize =
    size === "sm" ? "h-7 w-7" : size === "lg" ? "h-12 w-12" : "h-9 w-9";
  const textSize =
    size === "sm"
      ? "text-[15px] tracking-[0.16em]"
      : size === "lg"
        ? "text-2xl tracking-[0.2em]"
        : "text-[17px] tracking-[0.18em]";

  if (variant === "icon") {
    return (
      <span className={`inline-flex items-center justify-center ${className}`}>
        <UnexusMark className={iconSize} />
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <UnexusMark className={iconSize} />
      <span
        dir="ltr"
        className={`font-sans font-extrabold uppercase text-[var(--logo-primary)] ${textSize}`}
      >
        UNEXUS
      </span>
    </span>
  );
}
