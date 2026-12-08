import React from "react";


interface CustomerHeaderProps {
  name?: string;
  email?: string;
  phone?: string;
  status?: string;
}

export const CustomerProfileHeader: React.FC<CustomerHeaderProps> = ({
  name = "John Doe",
  email = "john.doe@email.com",
  phone = "(555) 123-4567",
  status = "Logged In",
}: CustomerHeaderProps) => {
  // Helper to get initials
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  return (
    <div className="w-full bg-white rounded-3xl p-6 flex items-center justify-between">
      <div className="flex items-center gap-8">
        {/* Avatar Square */}
        <div className="w-32 h-32 bg-[#AEE4F2] rounded-2xl flex items-center justify-center">
          <span className="text-3xl font-bold text-[#0B4050] tracking-tighter">
            {initials}
          </span>
        </div>

        {/* Info Section */}
        <div className="flex flex-col md:flex-row md:items-end gap-2 md:gap-12">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-slate-800">{name}</h2>
            <div className="flex items-center gap-1 text-sm">
              <span className="text-slate-400 font-medium">Email:</span>
              <span className="text-slate-500 font-medium">{email}</span>
            </div>
          </div>

          <div className="flex items-center gap-1 text-sm mb-0.5">
            <span className="text-slate-400 font-medium">Phone:</span>
            <span className="text-slate-500 font-medium">{phone}</span>
          </div>
        </div>
      </div>

      {/* Status Badge */}
      <div className="self-start md:self-center">
        <div className="bg-[#DCFCE7] text-[#166534] px-4 py-1.5 rounded-full text-[11px] font-bold shadow-none border-none">
          {status}
        </div>
      </div>
    </div>
  );
};

export default CustomerProfileHeader;