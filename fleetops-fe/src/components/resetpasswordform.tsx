import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, ArrowLeft } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { authClient } from "@/lib/auth-client";
import toast from "react-hot-toast";

export const ResetPasswordForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token") ?? "";

  if (!token) {
    return (
      <div className="w-full max-w-sm sm:max-w-md md:max-w-lg 2xl:max-w-xl 3xl:max-w-4xl py-8 sm:py-10 md:py-12 2xl:py-16 3xl:py-20 rounded-2xl sm:rounded-3xl bg-white/90 backdrop-blur-xs px-5 sm:px-7 md:px-10 2xl:px-14 3xl:px-20 ring-inset ring-3 ring-rvgray shadow-2xl">
        <div className="flex flex-col items-center text-center space-y-4 3xl:space-y-6 mt-6">
          <h1 className="text-xl sm:text-2xl 2xl:text-3xl 3xl:text-5xl font-medium text-rvblue">Invalid link</h1>
          <p className="text-sm 2xl:text-base 3xl:text-xl text-rvgraytwo">
            This reset link is invalid or has expired.
          </p>
          <Link
            to="/forgot-password"
            className="inline-flex items-center gap-2 text-sm 3xl:text-lg font-medium text-rvblue hover:underline"
          >
            Request a new reset link
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const { error } = await authClient.resetPassword({
        newPassword: password,
        token,
      });

      if (error) throw error;

      toast.success("Password reset successfully!");
      navigate("/signin", { replace: true });
    } catch (error: any) {
      toast.error(error?.message || "Failed to reset password. The link may have expired.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-lg 2xl:max-w-xl 3xl:max-w-4xl py-12 2xl:py-16 3xl:py-20 rounded-3xl bg-white/90 backdrop-blur-xs px-10 2xl:px-14 3xl:px-20 ring-inset ring-3 ring-rvgray shadow-2xl">
      <div className="mb-8 3xl:mb-12">
        <h1 className="text-xl sm:text-2xl 2xl:text-3xl 3xl:text-5xl mt-6 font-medium text-rvblue">
          Set new password
        </h1>
        <p className="mt-4 text-sm 2xl:text-base 3xl:text-xl text-rvgraytwo">
          Choose a strong password for your account.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 3xl:space-y-14">
        <div className="space-y-2 3xl:space-y-3">
          <Label htmlFor="password" className="text-sm 3xl:text-lg font-medium text-slate-700">
            New Password
          </Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter new password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-11 sm:h-12 2xl:h-14 3xl:h-20 rounded-xl border-slate-200 bg-slate-50 pr-10 text-slate-800 placeholder:text-slate-400 3xl:text-lg"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-600 hover:text-blue-700"
            >
              {showPassword ? <EyeOff className="h-4 w-4 3xl:h-6 3xl:w-6" /> : <Eye className="h-4 w-4 3xl:h-6 3xl:w-6" />}
            </button>
          </div>
        </div>

        <div className="space-y-2 3xl:space-y-3">
          <Label htmlFor="confirm-password" className="text-sm 3xl:text-lg font-medium text-slate-700">
            Confirm Password
          </Label>
          <div className="relative">
            <Input
              id="confirm-password"
              type={showConfirm ? "text" : "password"}
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="h-11 sm:h-12 2xl:h-14 3xl:h-20 rounded-xl border-slate-200 bg-slate-50 pr-10 text-slate-800 placeholder:text-slate-400 3xl:text-lg"
              required
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-600 hover:text-blue-700"
            >
              {showConfirm ? <EyeOff className="h-4 w-4 3xl:h-6 3xl:w-6" /> : <Eye className="h-4 w-4 3xl:h-6 3xl:w-6" />}
            </button>
          </div>
        </div>

        <Button
          disabled={loading}
          type="submit"
          className="h-11 sm:h-12 2xl:h-14 3xl:h-20 w-full cursor-pointer rounded-xl bg-rvlightblue text-sm sm:text-base 2xl:text-lg 3xl:text-2xl font-semibold text-gray-800 hover:bg-[#52AEBE]"
        >
          {loading ? "Resetting..." : "Reset password"}
        </Button>

        <div className="text-center">
          <Link
            to="/signin"
            className="inline-flex items-center gap-2 text-sm 3xl:text-lg text-slate-600 hover:text-slate-800 hover:underline"
          >
            <ArrowLeft className="w-4 h-4 3xl:w-5 3xl:h-5" />
            Back to Sign in
          </Link>
        </div>
      </form>
    </div>
  );
};
