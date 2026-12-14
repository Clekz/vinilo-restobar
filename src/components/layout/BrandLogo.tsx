import Image from "next/image";

interface BrandLogoProps {
  size?: number;
  className?: string;
  priority?: boolean;
}

export function BrandLogo({
  size = 44,
  className = "h-11 w-11",
  priority = false,
}: BrandLogoProps) {
  return (
    <span
      className={`relative inline-block shrink-0 overflow-hidden rounded-full ${className}`}
    >
      <Image
        src="/images/logo-vinilo.png"
        alt="Vinilo Restobar — Nueva Etapa Lautaro"
        width={size}
        height={size}
        priority={priority}
        className="h-full w-full object-cover"
      />
    </span>
  );
}
