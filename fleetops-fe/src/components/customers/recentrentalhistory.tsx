import { RentalHistoryTable } from "./recenthistorytable";

export const RecentRentalHistory = ({ data }: { data: any[] }) => {
  return (
    <div className="space-y-4 bg-white rounded-3xl">
      <div className="p-6">
        <h2 className="text-xl font-bold text-[#1E3A5F]">Recent Rental History</h2>
        <p className="text-sm text-slate-500 font-medium">
          View your recent and upcoming rentals
        </p>
      </div>
      <div >
        <RentalHistoryTable data={data} />
      </div>
    </div>
  );
};