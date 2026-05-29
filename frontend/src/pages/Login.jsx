import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, NavLink } from "react-router";
import { loginUser, socialLogin } from "../authSlice";
import { signInWithGoogle } from "../firebase";
import Icon from "../components/stitch/Icon";
import { GoogleIcon, SocialButton } from "../components/stitch/SocialAuth";
import Navbar from "../components/layout/Navbar";
import LiquidEther from "../components/ui/LiquidEther";
import { motion } from "framer-motion";

const loginSchema = z.object({
  emailId: z.string().email("Invalid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, loading, error } = useSelector((s) => s.auth);
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(loginSchema) });

  useEffect(() => {
    if (isAuthenticated) navigate("/problems");
  }, [isAuthenticated, navigate]);

  const handleGoogleLogin = async () => {
    try {
      const userData = await signInWithGoogle();
      dispatch(socialLogin({ email: userData.email, displayName: userData.displayName, uid: userData.uid }));
    } catch (err) {
      console.error("Google sign-in failed:", err);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-0 pointer-events-none">
        <LiquidEther
          colors={['#6B3FFF', '#FF6BEB', '#7DF9FF']}
          mouseForce={30}
          cursorSize={120}
          resolution={0.6}
          autoDemo={true}
          autoSpeed={0.8}
          autoIntensity={3}
        />
      </div>
      <Navbar />
      <div className="relative flex min-h-[calc(100dvh-4rem)] items-center justify-center overflow-hidden font-body-md text-on-background">
      <div className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,_rgba(34,42,61,0.4)_0%,_#0b1326_60%)]" />
      <motion.main initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="relative z-10 w-full max-w-[420px] px-margin-mobile md:px-0">
        <div className="mb-8 text-center">
          <h1 className="mb-2 font-headline-xl text-headline-xl tracking-tight text-primary">Code Success</h1>
          <p className="font-body-md text-body-md text-on-surface-variant">Sign in to continue your journey.</p>
        </div>
        <div className="rounded-xl border border-surface-container-high bg-surface-container-low p-8 shadow-[0_4px_24px_rgba(0,0,0,0.4)]">
          <form onSubmit={handleSubmit((d) => dispatch(loginUser(d)))} className="space-y-5">
            {error && (
              <div className="rounded border border-error/40 bg-error-container/30 px-3 py-2 text-body-md text-error">
                {typeof error === "string" ? error : "Login failed"}
              </div>
            )}
            <div>
              <label className="mb-2 block font-label-caps text-label-caps text-on-surface-variant">Email or Username</label>
              <div className="relative">
                <Icon name="person" size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-outline-variant pointer-events-none" />
                <input
                  type="email"
                  placeholder="developer@example.com"
                  className={`w-full rounded border bg-surface py-2.5 pl-10 pr-3 font-body-md text-on-surface input-glow placeholder:text-surface-bright ${errors.emailId ? "border-error" : "border-outline-variant"}`}
                  {...register("emailId")}
                />
              </div>
              {errors.emailId && <p className="mt-1 text-code-sm text-error">{errors.emailId.message}</p>}
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="block font-label-caps text-label-caps text-on-surface-variant">Password</label>
                <span className="font-code-sm text-code-sm text-primary hover:text-primary-fixed-dim">Forgot?</span>
              </div>
              <div className="relative">
                <Icon name="lock" size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-outline-variant pointer-events-none" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className={`w-full rounded border bg-surface py-2.5 pl-10 pr-10 font-body-md text-on-surface input-glow ${errors.password ? "border-error" : "border-outline-variant"}`}
                  {...register("password")}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-outline-variant hover:text-on-surface"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  <Icon name={showPassword ? "visibility" : "visibility_off"} size={20} />
                </button>
              </div>
              {errors.password && <p className="mt-1 text-code-sm text-error">{errors.password.message}</p>}
            </div>
            <div className="flex items-center">
              <input type="checkbox" id="remember-me" className="h-4 w-4 rounded border-outline-variant bg-surface text-primary focus:ring-primary" />
              <label htmlFor="remember-me" className="ml-2 block font-body-md text-body-md text-on-surface-variant">
                Remember me for 30 days
              </label>
            </div>
            <motion.button
              type="submit"
              disabled={loading}
              whileTap={{ scale: 0.95 }}
              className="flex w-full items-center justify-center gap-2 rounded bg-primary py-2.5 font-body-lg text-on-primary transition-transform hover:bg-primary-fixed-dim focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background active:scale-[0.98] disabled:opacity-60 cursor-pointer"
            >
              {loading ? "Signing in..." : "Sign In"}
              {!loading && <Icon name="arrow_forward" size={20} />}
            </motion.button>
          </form>
          <div className="mt-8 flex items-center justify-between">
            <span className="w-1/5 border-b border-surface-container-highest" />
            <span className="px-2 font-code-sm uppercase tracking-wider text-on-surface-variant">Or continue with</span>
            <span className="w-1/5 border-b border-surface-container-highest" />
          </div>
          <div className="mt-6 space-y-3">
            <SocialButton onClick={handleGoogleLogin}>
              <GoogleIcon /> Google
            </SocialButton>
          </div>
          <p className="mt-8 text-center font-body-md text-body-md text-on-surface-variant">
            Don&apos;t have an account?{" "}
            <NavLink to="/signup" className="text-primary transition-colors hover:text-primary-fixed-dim">
              Sign up
            </NavLink>
          </p>
        </div>
      </motion.main>
    </div>
    </>
  );
}
