import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import { authClient } from "@/lib/auth-client";
import toast from "react-hot-toast";

export const ForgotPasswordForm = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await authClient.requestPasswordReset({
        email,
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) throw error;

      setSent(true);
      toast.success("Reset link sent! Check your inbox.");
    } catch (error: any) {
      toast.error(error?.message || "Failed to send reset email. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      setTimeout(() => {
        setSent(false);
      }, 5000),
      <div className="w-full max-w-md sm:max-w-lg md:max-w-xl lg:max-w-2xl 2xl:max-w-3xl 3xl:max-w-5xl py-8 sm:py-10 md:py-12 lg:py-14 2xl:py-16 3xl:py-20 rounded-2xl sm:rounded-3xl bg-white/90 backdrop-blur-xs px-6 sm:px-8 md:px-12 lg:px-14 2xl:px-16 3xl:px-20 ring-inset ring-3 ring-rvgray shadow-2xl">
        <div className="flex flex-col items-center text-center space-y-4 3xl:space-y-6 mt-6">
          <div className="inline-flex items-center justify-center w-16 h-16 3xl:w-24 3xl:h-24 rounded-full bg-sky-50">
            <Mail className="w-8 h-8 3xl:w-12 3xl:h-12 text-sky-500" />
          </div>
          <h1 className="text-xl sm:text-2xl lg:text-3xl 2xl:text-4xl 3xl:text-5xl font-medium text-rvblue">Check your email</h1>
          <p className="text-sm 2xl:text-base 3xl:text-xl text-rvgraytwo max-w-xs 3xl:max-w-md">
            We sent a password reset link to{" "}
            <span className="font-medium text-slate-700">{email}</span>.
            The link expires in 1 hour.
          </p>
          <p className="text-xs 3xl:text-base text-slate-400">
            Didn't receive it? Check your spam folder or{" "}
            <button
              onClick={() => setSent(false)}
              className="text-rvblue hover:underline font-medium"
            >
              try again
            </button>
            .
          </p>
          <Link
            to="/signin"
            className="mt-4 inline-flex items-center gap-2 text-sm 3xl:text-lg text-slate-600 hover:text-slate-800 hover:underline"
          >
            <ArrowLeft className="w-4 h-4 3xl:w-5 3xl:h-5" />
            Back to Sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-sm sm:max-w-md md:max-w-lg 2xl:max-w-xl 3xl:max-w-4xl py-8 sm:py-10 md:py-12 2xl:py-16 3xl:py-20 rounded-2xl sm:rounded-3xl bg-white/90 backdrop-blur-xs px-5 sm:px-7 md:px-10 2xl:px-14 3xl:px-20 ring-inset ring-3 ring-rvgray shadow-2xl">
      <div className="mb-8 3xl:mb-12">
        <h1 className="text-xl sm:text-2xl lg:text-3xl 2xl:text-4xl 3xl:text-5xl mt-4 sm:mt-6 font-medium text-rvblue">
          Forgot your password?
        </h1>
        <p className="mt-4 text-sm 2xl:text-base 3xl:text-xl text-rvgraytwo">
          Enter your account email and we'll send you a reset link.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 3xl:space-y-14">
        <div className="space-y-2 3xl:space-y-3">
          <Label htmlFor="email" className="text-sm 3xl:text-lg font-medium text-slate-700">
            Email
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="Input company email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-11 sm:h-12 lg:h-14 2xl:h-16 3xl:h-20 rounded-xl border-slate-200 bg-slate-50 text-slate-800 placeholder:text-slate-400 3xl:text-lg"
            required
          />
        </div>

        <Button
          disabled={loading}
          type="submit"
          className="h-11 sm:h-12 lg:h-14 2xl:h-16 3xl:h-20 w-full cursor-pointer rounded-xl bg-rvlightblue text-sm sm:text-base lg:text-lg 2xl:text-xl 3xl:text-2xl font-semibold text-gray-800 hover:bg-[#52AEBE]"
        >
          {loading ? "Sending..." : "Send reset link"}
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
