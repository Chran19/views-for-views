export default function KaizerLogo({ className = "h-8 w-auto", showText = true }: { className?: string; showText?: boolean }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <img
        src="/logo.png"
        alt="Kaizer Logo"
        className="h-full w-auto object-contain rounded-md"
      />
      {showText && (
        <span
          className="font-serif font-bold tracking-[0.14em] uppercase mt-0.5 text-foreground"
          style={{ fontSize: "1.15em" }}
        >
          KAIZER
        </span>
      )}
    </div>
  );
}
