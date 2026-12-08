import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ShieldCheck, ArrowLeft, Loader2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { getDashboardRouteByRole } from "@/utils/rolehelper.utils";

export const VerifyOtpPage = () => {
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const navigate = useNavigate();

  const sendOtp = useCallback(async (isResend = false) => {
    if (isResend) setResending(true);
    try {
      const { error } = await authClient.twoFactor.sendOtp();
      if (error) {
        toast.error(error.message || "Failed to send verification code");
      } else if (isResend) {
        toast.success("New verification code sent!");
        setCooldown(60); // 60 seconds cooldown
      }
    } catch (err) {
      toast.error("Could not send verification code");
    } finally {
      if (isResend) setResending(false);
    }
  }, []);

  useEffect(() => {
    sendOtp();
  }, [sendOtp]);

  useEffect(() => {
    if (cooldown > 0) {
      const timer = setInterval(() => setCooldown((prev) => prev - 1), 1000);
      return () => clearInterval(timer);
    }
  }, [cooldown]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) {
      toast.error("Please enter a valid 6-digit code");
      return;
    }

    setLoading(true);
    try {
      const { error } = await authClient.twoFactor.verifyOtp({
        code: otp,
      });

      if (error) {
        toast.error(error.message || "Invalid or expired code");
      } else {
        // Fetch current session to get the user's role
        const { data: sessionData } = await authClient.getSession();
        const role = sessionData?.user?.role;
        const redirectTo = getDashboardRouteByRole(role);
        
        console.log(`[OTP DEBUG] Verified. Role: ${role}, Redirecting to: ${redirectTo}`);
        toast.success("Identity verified! Redirecting...");
        navigate(redirectTo, { replace: true });
      }
    } catch (err: any) {
      toast.error("An unexpected error occurred during verification");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-2xl shadow-xl shadow-slate-200/50 animate-in fade-in zoom-in duration-500">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-sky-50 text-sky-500 mb-6 group transition-all hover:scale-110">
            <ShieldCheck className="w-8 h-8 group-hover:rotate-6 transition-transform" />
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Security Code</h2>
          <p className="mt-3 text-slate-500 text-sm">
            We've sent a 6-digit verification code to your email. Please enter it below to continue.
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleVerify}>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="otp" className="text-slate-700 font-semibold ml-1">Verification Code</Label>
              <Input
                id="otp"
                type="text"
                maxLength={6}
                placeholder="000000"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                className="h-14 text-center text-3xl font-mono tracking-[0.75em] bg-slate-50 border-slate-100 focus:ring-sky-200 transition-all focus:bg-white"
                autoFocus
                required
              />
            </div>
          </div>

          <div className="space-y-4">
            <Button
              type="submit"
              disabled={loading || otp.length < 6}
              className="w-full h-12 bg-sky-500 hover:bg-sky-600 text-white font-bold rounded-xl shadow-lg shadow-sky-200/50 transition-all hover:-translate-y-0.5 active:scale-95 disabled:hover:translate-y-0 disabled:opacity-70"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                "Verify & Continue"
              )}
            </Button>

            <button
              type="button"
              onClick={() => navigate("/signin")}
              className="w-full flex items-center justify-center gap-2 text-sm text-slate-400 hover:text-sky-500 font-medium transition-colors py-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Sign In
            </button>
          </div>
        </form>

        <div className="pt-6 border-t border-slate-50 text-center space-y-4">
          <p className="text-sm text-slate-600">
            Didn't receive the code?{" "}
            <button
              onClick={() => sendOtp(true)}
              disabled={resending || cooldown > 0}
              className="text-sky-500 font-semibold hover:text-sky-600 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors"
            >
              {resending ? "Sending..." : cooldown > 0 ? `Resend in ${cooldown}s` : "Resend Code"}
            </button>
          </p>
          <p className="text-xs text-slate-400">
            Check your spam folder or contact support if the issue persists.
          </p>
        </div>
      </div>
    </div>
  );
};
