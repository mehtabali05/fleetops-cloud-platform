import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { authClient } from "@/lib/auth-client";
import toast from "react-hot-toast";

export const SignUpForm = () => {
    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState("");
    const [name, setName] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const getRedirectByRole = (role?: string | null) => {
        switch (role) {
        case "admin":
            return "/";
        case "manager":
            return "/branch/dashboard";
        case "technician":
            return "/technician/dashboard";
        case "customer":
            return "/user/dashboard";
        default:
            return "/signin";
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
        await authClient.signUp.email({
            email,
            password,
            name,
        });

        const { data: session } = await authClient.getSession();

        toast.success("Sign up successful");

        const redirectTo = getRedirectByRole(session?.user?.role);
        navigate(redirectTo, { replace: true });
        } catch (error: any) {
        console.error(error);
        toast.error(error?.error?.message || "Sign up failed");
        } finally {
        setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-md sm:max-w-lg md:max-w-xl lg:max-w-2xl 2xl:max-w-3xl 3xl:max-w-5xl py-8 sm:py-10 md:py-12 lg:py-14 2xl:py-16 3xl:py-20 rounded-2xl sm:rounded-3xl bg-white/90 backdrop-blur-xs px-6 sm:px-8 md:px-12 lg:px-14 2xl:px-16 3xl:px-20 ring-inset ring-3 ring-rvgray shadow-2xl">
            {/* Header */}
            <div className="mb-8 3xl:mb-12">
                <h1 className="text-xl sm:text-2xl lg:text-3xl 2xl:text-4xl 3xl:text-5xl mt-4 sm:mt-6 font-medium text-rvblue">
                    Welcome to Roaming Bears
                </h1>
                <p className="mt-3 text-sm sm:text-base 2xl:text-lg 3xl:text-xl text-rvgraytwo">
                    Sign up to manage branches, rentals, and operations.
                </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5 3xl:space-y-16">
                {/* Name */}
                <div className="space-y-2 3xl:space-y-3">
                    <Label htmlFor="name" className="text-sm 3xl:text-lg font-medium text-slate-700">
                        Full Name
                    </Label>
                    <Input
                        id="name"
                        type="text"
                        placeholder="Input full name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="h-11 sm:h-12 lg:h-14 2xl:h-16 3xl:h-20 rounded-xl border-slate-200 bg-slate-50 text-slate-800 placeholder:text-slate-400 3xl:text-lg"
                        required
                    />
                </div>

                {/* Email */}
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

                {/* Password */}
                <div className="space-y-2 3xl:space-y-3">
                    <Label htmlFor="password" className="text-sm 3xl:text-lg font-medium text-slate-700">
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

                {/* Sign In link */}
                <div className="flex items-center">
                    <p className="text-sm 3xl:text-lg text-slate-600">
                        Already have an account?{" "}
                        <Link
                            to="/signin"
                            className="font-medium text-slate-700 hover:text-slate-900 hover:underline"
                        >
                            Sign in
                        </Link>
                    </p>
                </div>

                {/* Submit Button */}
                <Button
                    disabled={loading}
                    type="submit"
                    className="h-11 sm:h-12 lg:h-14 2xl:h-16 3xl:h-20 w-full cursor-pointer rounded-xl bg-rvlightblue text-sm sm:text-base lg:text-lg 2xl:text-xl 3xl:text-2xl font-semibold text-gray-800 hover:bg-[#52AEBE]"
                >
                    {loading ? "Signing up..." : "Sign up"}
                </Button>
            </form>
        </div>
    );
};
