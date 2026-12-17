export default function Logo({ className = "w-8 h-8", variant = "light" }) {
  const srcMap = {
    light: "/Logo-Black.png",
    dark: "/Logo-Gold.png",
    white: "/Logo-White.png",
  };

  return (
    <img
      src={srcMap[variant] || "/Logo-Black.png"}
      alt="GigFlow Logo"
      className={`object-contain ${className}`}
    />
  );
}
