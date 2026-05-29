import { NavLink } from "react-router";
import Icon from "./Icon";

const col1 = [
  { to: "/problems", label: "Problems" },
  { to: "/contest", label: "Contest" },
  { to: "/discuss", label: "Discuss" },
  { to: "/game", label: "Game" },
];

const col2 = [
  { to: "/interview", label: "Interview" },
  { to: "/chat", label: "Chat" },
  { to: "/leaderboard", label: "Leaderboard" },
  { to: "/dashboard", label: "Dashboard" },
];

export default function StitchFooter() {
  return (
    <footer className="mt-auto w-full border-t border-outline-variant bg-surface-container-low shrink-0">
      <div className="mx-auto grid w-full max-w-container-max grid-cols-12 gap-y-8 gap-x-gutter px-margin-mobile py-12 md:px-margin-desktop">
        <div className="col-span-12 md:col-span-4">
          <NavLink to="/" className="text-headline-xl font-headline-xl text-primary">Code Success</NavLink>
          <p className="mt-3 text-body-md text-on-surface-variant leading-relaxed max-w-xs">
            A high-performance platform for developers. Solve problems, compete, and grow.
          </p>
          <div className="mt-5 flex gap-3">
            <a href="mailto:rishisharmacse2028@gmail.com" aria-label="Email" className="flex h-9 w-9 items-center justify-center rounded-lg border border-outline-variant text-on-surface-variant transition-colors hover:border-primary hover:text-primary">
              <Icon name="mail" size={18} />
            </a>
            <a href="https://github.com/Rishisharmacoder" target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="flex h-9 w-9 items-center justify-center rounded-lg border border-outline-variant text-on-surface-variant transition-colors hover:border-primary hover:text-primary">
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-[18px] w-[18px]">
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844a9.59 9.59 0 012.504.338c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
              </svg>
            </a>
            <a href="https://www.linkedin.com/in/rishi-sharma-929387325/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="flex h-9 w-9 items-center justify-center rounded-lg border border-outline-variant text-on-surface-variant transition-colors hover:border-primary hover:text-primary">
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-[18px] w-[18px]">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
              </svg>
            </a>
          </div>
        </div>
        <div className="col-span-6 md:col-span-2">
          <h4 className="mb-4 font-headline-md text-headline-md text-on-surface-variant">Quick Links</h4>
          <ul className="space-y-3">
            {col1.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} className="text-body-md text-on-surface-variant transition-colors hover:text-primary">
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
        <div className="col-span-6 md:col-span-2">
          <h4 className="mb-4 font-headline-md text-headline-md text-on-surface-variant">More</h4>
          <ul className="space-y-3">
            {col2.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} className="text-body-md text-on-surface-variant transition-colors hover:text-primary">
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
        <div className="col-span-12 md:col-span-4">
          <h4 className="mb-4 font-headline-md text-headline-md text-on-surface-variant">Contact</h4>
          <ul className="space-y-3">
            <li className="flex items-center gap-2"><Icon name="mail" size={18} className="text-primary" /><span className="text-body-md text-on-surface-variant">rishisharmacse2028@gmail.com</span></li>
            <li className="flex items-center gap-2"><Icon name="call" size={18} className="text-primary" /><span className="text-body-md text-on-surface-variant">+91 9835069654</span></li>
            <li className="flex items-center gap-2"><Icon name="location_on" size={18} className="text-primary" /><span className="text-body-md text-on-surface-variant">Bihar, India</span></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-outline-variant">
        <div className="mx-auto flex max-w-container-max flex-col items-center justify-between gap-2 px-margin-mobile py-5 md:flex-row md:px-margin-desktop">
          <p className="text-code-sm text-on-surface-variant">Copyright © {new Date().getFullYear()} Code Success. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
