import react from "react";
import authImage from "/images/auth-screen.png";
import logo from "/images/logo.png";
import { ForgotPasswordForm } from "@/components/forgotpasswordform";

export const ForgotPasswordPage: react.FC = () => {
  return (
    <div
      className="h-screen bg-cover bg-center overflow-hidden"
      style={{ backgroundImage: `url(${authImage})` }}
    >
      <div className="h-full flex relative">
        {/* Left panel */}
        <div className="hidden md:flex md:flex-col h-full w-[55%] 2xl:w-[60%] 3xl:w-[75%] pl-10 2xl:pl-20 3xl:pl-28 pt-10 3xl:pt-16 shrink-0">
          <img src={logo} alt="Logo" className="w-22 3xl:w-36" />
          <div className="text-white absolute bottom-10 left-10 2xl:left-20 3xl:left-28 3xl:bottom-16">
            <h2 className="text-3xl 2xl:text-5xl 3xl:text-7xl font-bold">
              Smart, Simple, and Fast Management
            </h2>
            <h2 className="text-sm 2xl:text-base 3xl:text-xl mt-2 3xl:mt-4 tracking-wider">
              Easily oversee rentals, branches, and services — stay in control
              and keep every <br /> operation running smoothly.
            </h2>
          </div>
        </div>

        {/* Right panel */}
        <div className="w-full md:w-[45%] 2xl:w-[40%] 3xl:w-[45%] flex items-center justify-center p-4 sm:p-6 md:px-8 2xl:px-16 3xl:px-20">
          <ForgotPasswordForm />
        </div>
      </div>
    </div>
  );
};
