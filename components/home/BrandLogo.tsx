import Link from "next/link";
import { Orb } from "./Orb";

type BrandLogoProps = {
  className?: string;
  orbClassName?: string;
  href?: string;
  onClick?: () => void;
};

export function BrandLogo({
  className = "brand",
  orbClassName = "brand-o-orb",
  href = "/",
  onClick,
}: BrandLogoProps) {
  const inner = (
    <>
      <span>akn</span>
      <span className="brand-o-wrap">
        <Orb variant="reception" className={orbClassName} />
      </span>
    </>
  );

  if (href) {
    return (
      <Link
        className={className}
        href={href}
        aria-label="Akno"
        onClick={onClick}
      >
        {inner}
      </Link>
    );
  }

  return (
    <span className={className} aria-label="Akno">
      {inner}
    </span>
  );
}