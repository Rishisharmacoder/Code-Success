import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, NavLink } from "react-router";
import { registerUser, socialLogin } from "../authSlice";
import { signInWithGoogle } from "../firebase";
import AuthLayout from "../components/layout/AuthLayout";
import Icon from "../components/ui/Icon";
import { GoogleIcon, SocialButton } from "../components/stitch/SocialAuth";
import Navbar from "../components/layout/Navbar";
import LiquidEther from "../components/ui/LiquidEther";
import { motion } from "framer-motion";

const signupSchema = z.object({
  firstName: z.string().min(3, "Minimum 3 characters"),
  emailId: z.string().email("Invalid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string().min(1, "Confirm your password"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export default function Signup() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, loading, error } = useSelector((s) => s.auth);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(signupSchema) });

  useEffect(() => {
    if (isAuthenticated) navigate("/problems");
  }, [isAuthenticated, navigate]);

  const onSubmit = (data) => dispatch(registerUser(data));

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
      <AuthLayout
      subtitle="Create your account and start coding."
      footer={
        <p className="text-body-md text-on-surface-variant">
          Already have an account?{" "}
          <NavLink to="/login" className="text-primary hover:text-primary-fixed-dim">
            Sign in
          </NavLink>
        </p>
      }
    >
      <motion.form initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {error && (
          <div className="rounded border border-error/40 bg-error-container/30 px-3 py-2 text-body-md text-error">
            {typeof error === "string" ? error : "Registration failed. Try again."}
          </div>
        )}
        <div>
          <label className="text-label-caps text-on-surface-variant mb-2 block">First Name</label>
          <input
            type="text"
            placeholder="Alex"
            className={`w-full rounded border bg-surface py-2.5 px-3 text-on-surface input-glow ${errors.firstName ? "border-error" : "border-outline-variant"}`}
            {...register("firstName")}
          />
          {errors.firstName && <p className="mt-1 text-code-sm text-error">{errors.firstName.message}</p>}
        </div>
        <div>
          <label className="text-label-caps text-on-surface-variant mb-2 block">Email</label>
          <input
            type="email"
            placeholder="developer@example.com"
            className={`w-full rounded border bg-surface py-2.5 px-3 text-on-surface input-glow ${errors.emailId ? "border-error" : "border-outline-variant"}`}
            {...register("emailId")}
          />
          {errors.emailId && <p className="mt-1 text-code-sm text-error">{errors.emailId.message}</p>}
        </div>
        <div>
          <label className="text-label-caps text-on-surface-variant mb-2 block">Password</label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              className={`w-full rounded border bg-surface py-2.5 px-3 pr-10 text-on-surface input-glow ${errors.password ? "border-error" : "border-outline-variant"}`}
              {...register("password")}
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-outline"
              onClick={() => setShowPassword(!showPassword)}
            >
              <Icon name={showPassword ? "visibility" : "visibility_off"} size={20} />
            </button>
          </div>
          {errors.password && <p className="mt-1 text-code-sm text-error">{errors.password.message}</p>}
        </div>
        <div>
          <label className="text-label-caps text-on-surface-variant mb-2 block">Confirm Password</label>
          <div className="relative">
            <input
              type={showConfirmPassword ? "text" : "password"}
              placeholder="••••••••"
              className={`w-full rounded border bg-surface py-2.5 px-3 pr-10 text-on-surface input-glow ${errors.confirmPassword ? "border-error" : "border-outline-variant"}`}
              {...register("confirmPassword")}
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-outline"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              <Icon name={showConfirmPassword ? "visibility" : "visibility_off"} size={20} />
            </button>
          </div>
          {errors.confirmPassword && <p className="mt-1 text-code-sm text-error">{errors.confirmPassword.message}</p>}
        </div>
        <motion.button
          type="submit"
          disabled={loading}
          whileTap={{ scale: 0.95 }}
          className="w-full rounded bg-primary py-2.5 font-semibold text-on-primary hover:bg-primary-fixed-dim disabled:opacity-60 cursor-pointer"
        >
          {loading ? "Creating account..." : "Sign Up"}
        </motion.button>
      </motion.form>
      <div className="mt-8 flex items-center justify-between">
        <span className="w-1/5 border-b border-surface-container-highest" />
        <span className="px-2 font-code-sm uppercase tracking-wider text-on-surface-variant">Or continue with</span>
        <span className="w-1/5 border-b border-surface-container-highest" />
      </div>
      <div className="mt-6 space-y-3">
        <SocialButton onClick={handleGoogleLogin} type="button">
          <GoogleIcon /> Google
        </SocialButton>
      </div>
    </AuthLayout>
    </>
  );
}
