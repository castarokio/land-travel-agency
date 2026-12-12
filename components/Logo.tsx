import Image from "next/image";

export function Logo({ compact = false, name = "Land Travel", src = "/assets/landtravel-logo.png" }: { compact?: boolean; name?: string; src?: string }) {
  return (
    <span className="logo" aria-label={name}>
      <span className="logo-mark">
        <Image
          src={src || "/assets/landtravel-logo.png"}
          unoptimized={Boolean(src && src !== "/assets/landtravel-logo.png")}
          alt=""
          width={1254}
          height={1254}
          sizes={compact ? "40px" : "52px"}
          priority
        />
      </span>
      {!compact && (
        <span className="logo-copy">
          {name === "Land Travel" ? <><strong>Land</strong><small>Travel</small></> : <strong>{name}</strong>}
        </span>
      )}
    </span>
  );
}
