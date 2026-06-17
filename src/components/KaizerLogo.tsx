export default function KaizerLogo({ className = "h-8 w-auto", showText = true }: { className?: string; showText?: boolean }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <img
        src="/logo.png"
        alt="Kaizer Logo"
        className="h-full w-auto object-contain"
      />
      {showText && (
        <span 
          className="font-bold tracking-tight uppercase mt-0.5" 
          style={{ 
            fontSize: "1.1em",
            background: "linear-gradient(to right, #4764F4, #7437F9)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent"
          }}
        >
          KAIZER
        </span>
      )}
    </div>
  );
}
