interface EradizLogoProps {
  compact?: boolean;
}

export function EradizLogo({ compact = false }: EradizLogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <img
        src="/eradiz-logo.png"
        alt="Logo Eradiz"
        width={30}
        height={30}
        className="w-[30px] h-[30px] rounded-lg object-cover shrink-0 ring-1 ring-white/15"
      />
      {!compact && (
        <span className="font-display text-lg font-bold tracking-tight text-white">
          Eradiz
        </span>
      )}
    </span>
  );
}
