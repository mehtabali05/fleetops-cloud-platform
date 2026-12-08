import { FaFileExport, FaUser } from "react-icons/fa6";

export function QuickActions() {
  return (
    <div className="w-[22%] rounded-2xl bg-white px-4 py-6 shadow-sm ring-1 ring-slate-100">
      <h2 className="mb-8 text-xl font-OutfitSemibold  text-rvblue ">
        Quick Actions
      </h2>

      <div className="space-y-2 text-sm">
        <button className="flex w-full items-center justify-center gap-3 cursor-pointer rounded-xl bg-[#9FE1F4] px-4 py-3 font-OutfitMedium text-[#0B4050] transition hover:bg-cyan-400">
          <FaFileExport className="h-5 w-5" />
          Export Report
        </button>

        <button className="flex w-full items-center justify-center gap-3 cursor-pointer rounded-xl bg-[#f4f4f4] px-4 py-3 font-OutfitMedium text-[#0B4050] transition hover:bg-cyan-400">
          <FaUser className="h-5 w-5" />
          Add User
        </button>
      </div>
    </div>
  );
}
