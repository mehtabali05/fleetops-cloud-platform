import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Eye, EyeOff } from "lucide-react";
import { Link } from "react-router-dom";
import { authClient } from "@/lib/auth-client";
import toast from "react-hot-toast";
import { getDashboardRouteByRole } from "@/utils/rolehelper.utils";

export const SigninForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // sign in request
      const { data, error } = await authClient.signIn.email({
        email,
        password,
      });

      if (error) {
        console.log("[SIGNIN DEBUG] Error returned:", error);
        // Handle 2FA required case in error
        if (error.status === 403 || error.code === "TWO_FACTOR_REQUIRED") {
          toast.success("Security code required");
          window.location.href = "/verify-otp";
          return;
        }
        throw error;
      }

      console.log("[SIGNIN DEBUG] Success. Data:", data);

      // Handle 2FA required case in data (Success response but needs verification)
      if ((data as any)?.twoFactorRequired || (data as any)?.twoFactorRedirect) {
        console.log("[SIGNIN DEBUG] 2FA required (from data)");
        toast.success("Security code required");
        window.location.href = "/verify-otp";
        return;
      }

      // Use the returned user/session data directly; fall back to a fresh session fetch
      // in case the role is not included in the sign-in response
      let userRole = data?.user?.role;
      if (!userRole) {
        const { data: sessionData } = await authClient.getSession();
        userRole = sessionData?.user?.role;
      }
      const redirectTo = getDashboardRouteByRole(userRole);

      console.log(`[SIGNIN DEBUG] Raw data from backend:`, data);
      console.log(`[SIGNIN DEBUG] Role: ${userRole}, Redirecting to: ${redirectTo}`);

      toast.success("Login successful");
      // Use window.location.href instead of navigate() to force a full page reload.
      // This eliminates the race condition where ProtectedRoute's useSession() renders
      // with a stale null-session before better-auth's reactive store updates.
      window.location.href = redirectTo;
    } catch (error: any) {
      console.error("[SIGNIN DEBUG] Catch Error:", error);
      toast.error(error?.message || error?.error?.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="w-full max-w-md sm:max-w-lg md:max-w-xl lg:max-w-2xl 2xl:max-w-3xl 3xl:max-w-5xl py-8 sm:py-10 md:py-12 lg:py-14 2xl:py-16 3xl:py-20 rounded-2xl sm:rounded-3xl bg-white/90 backdrop-blur-xs px-6 sm:px-8 md:px-12 lg:px-14 2xl:px-16 3xl:px-20 ring-inset ring-3 ring-rvgray shadow-2xl">
      {/* Header */}
      <div className="mb-10 3xl:mb-20">
        <h1 className="text-xl sm:text-2xl lg:text-3xl 2xl:text-4xl 3xl:text-5xl mt-4 sm:mt-6 font-medium text-rvblue">
          Welcome to Roaming Bears
        </h1>
        <p className="mt-3 text-sm sm:text-base lg:text-base 2xl:text-lg 3xl:text-xl text-rvgraytwo">
          Sign in to manage branches, rentals, and operations.
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-5 3xl:space-y-14">
        {/* Email */}
        <div className="space-y-2 3xl:space-y-3">
          <Label htmlFor="email" className="text-sm 3xl:text-lg font-medium text-slate-700">
            Email
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="Input Company email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-11 sm:h-12 lg:h-14 2xl:h-16 3xl:h-20 rounded-xl border-slate-200 bg-slate-50 text-slate-800 placeholder:text-slate-400 3xl:text-lg"
            required
          />
        </div>

        {/* Password */}
        <div className="space-y-2 3xl:space-y-3">
          <Label
            htmlFor="password"
            className="text-sm 3xl:text-lg font-medium text-slate-700"
          >
            Password
          </Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Input password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-11 sm:h-12 lg:h-14 2xl:h-16 3xl:h-20 rounded-xl border-slate-200 bg-slate-50 pr-10 text-slate-800 placeholder:text-slate-400 3xl:text-lg"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-600 hover:text-blue-700"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4 3xl:h-6 3xl:w-6" />
              ) : (
                <Eye className="h-4 w-4 3xl:h-6 3xl:w-6" />
              )}
            </button>
          </div>
        </div>

        {/* Remember Me & Sign up */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Checkbox
              id="remember"
              checked={rememberMe}
              onCheckedChange={(checked) => setRememberMe(checked === true)}
              className="bg-white shadow-none border border-rvgray cursor-pointer 3xl:h-5 3xl:w-5"
            />
            <Label
              htmlFor="remember"
              className="text-sm 3xl:text-lg font-normal text-black cursor-pointer"
            >
              Remember me
            </Label>
          </div>

          <div className="text-center">
            <Link
              to="/signup"
              className="text-sm 3xl:text-lg text-slate-600 hover:text-slate-800 hover:underline"
            >
              Sign up
            </Link>
          </div>
        </div>


        {/* Login Button */}
        <Button
          disabled={loading}
          type="submit"
          className="h-11 sm:h-12 lg:h-14 2xl:h-16 3xl:h-20 w-full cursor-pointer rounded-xl bg-rvlightblue text-sm sm:text-base lg:text-lg 2xl:text-xl 3xl:text-2xl font-semibold text-gray-800 hover:bg-[#52AEBE]"
        >
          {loading ? "Signing in..." : "Sign in"}
        </Button>

        {/* Forget Password */}
        <div className="text-center">
          <Link
            to="/forgot-password"
            className="text-sm 3xl:text-lg text-slate-600 hover:text-slate-800 hover:underline"
          >
            Forget Password?
          </Link>
        </div>
      </form>
    </div>
  );
};
