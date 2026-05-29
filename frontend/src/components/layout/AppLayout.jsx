import Navbar from "./Navbar";

export default function AppLayout({ children, variant = "app" }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar variant={variant} />
      <main className="mx-auto w-full max-w-container-max flex-1 px-margin-mobile py-6 md:px-margin-desktop md:py-8">
        {children}
      </main>
    </div>
  );
}
