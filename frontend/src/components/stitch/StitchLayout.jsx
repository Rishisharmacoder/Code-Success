import StitchNavbar from "./StitchNavbar";
import StitchFooter from "./StitchFooter";

export default function StitchLayout({ active, children, footer = true, brandIcon = false, className = "" }) {
  return (
    <div className={`min-h-screen flex flex-col bg-background text-on-background antialiased ${className}`}>
      <StitchNavbar active={active} brandIcon={brandIcon} />
      {children}
      {footer && <StitchFooter />}
    </div>
  );
}
