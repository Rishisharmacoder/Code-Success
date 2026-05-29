import { NavLink } from "react-router";

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden px-margin-mobile">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(34,42,61,0.4)_0%,_#0b1326_60%)]" />
      <main className="relative z-10 w-full max-w-[420px] py-10">
        <div className="mb-8 text-center">
          <NavLink to="/" className="text-headline-xl text-primary tracking-tight">
            Code Success
          </NavLink>
          <p className="mt-2 text-body-md text-on-surface-variant">{subtitle}</p>
        </div>
        <div className="rounded-xl border border-surface-container-high bg-surface-container-low p-8 shadow-[0_4px_24px_rgba(0,0,0,0.4)]">
          {title && <h2 className="mb-6 text-headline-md text-on-surface">{title}</h2>}
          {children}
        </div>
        {footer && <div className="mt-6 text-center">{footer}</div>}
      </main>
    </div>
  );
}
