import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import {
  BsBoxSeamFill,
  BsFillExclamationTriangleFill,
  BsGraphUpArrow,
  BsCalendar2EventFill,
  BsCurrencyDollar
} from "react-icons/bs";

interface PartDetailsModalProps {
  part: any;
  isOpen: boolean;
  onClose: () => void;
}

export function PartDetailsModal({
  part,
  isOpen,
  onClose,
}: PartDetailsModalProps) {

  if (!part) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className=" h-[90vh] rounded-3xl overflow-y-auto border-[#D2D2D2] scrollbar-hide !max-w-2xl ">
        <DialogHeader className="flex flex-row items-center justify-between">
          <DialogTitle className="text-2xl font-semibold text-slate-800">
            Part Details
          </DialogTitle>
        </DialogHeader>

        {/* Part Basic Info */}
        <div className="flex flex-wrap gap-4 mb-8">
          {/* Main Info Card */}
          <div className="flex flex-col gap-1.5 p-6 bg-[#FBFBFC] rounded-3xl min-w-[340px]">
            <h2 className="text-md font-bold text-slate-900">
              {part.partName}
            </h2>
            <p className="text-sm font-medium text-slate-400">
              {/* SKU:AF-PREM-001 */}
              {part.partId}
            </p>
            {/* <p className="text-sm font-semibold text-slate-900 mt-2">
              Supplier: {part.supplier}
            </p> */}
          </div>

          {/* Metadata Card */}
          <div className="flex flex-col gap-3 p-6 bg-[#FBFBFC] rounded-3xl h-fit min-w-[220px]">
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-500">Category:</span>
              <span className="text-sm font-bold text-slate-900">
                {part.category}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-500">Branch:</span>
              <span className="text-sm font-bold text-slate-900">
                {part.branch}
              </span>
            </div>
          </div>
        </div>

        {/* Description */}
        {part.description && (
          <div className="mb-8 p-6 bg-[#FBFBFC] rounded-3xl">
            <h3 className="text-sm font-bold text-slate-800 mb-2 italic">Description</h3>
            <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
              {part.description}
            </p>
          </div>
        )}

        {/* Stock Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mb-8">
          {/* Current Stock */}
          <div className="flex flex-col justify-between py-8 pl-3 rounded-3xl bg-rv-partPurple h-44 ">
            <span className="text-sm font-medium text-slate-500">Current Stock</span>
            <div className="flex items-center">
              <BsBoxSeamFill className="text-xl text-[#A881B5]" />
            </div>
            <span className="text-2xl font-bold text-slate-900">{part.stockQuantity}</span>
          </div>

          {/* Reorder Level */}
          <div className="flex flex-col justify-between py-8 pl-3 rounded-3xl bg-rv-partBlue h-44 ">
            <span className="text-sm font-medium text-slate-500">Reorder Level</span>
            <div className="flex items-center">
              <BsFillExclamationTriangleFill className="text-xl text-[#3D8AAF]" />
            </div>
            <span className="text-2xl font-bold text-slate-900">{part.reorder}</span>
          </div>

          {/* Total Sold */}
          <div className="flex flex-col justify-between py-8 pl-3 rounded-3xl bg-rv-partGreen h-44 ">
            <span className="text-sm font-medium text-slate-500">Total Sold</span>
            <div className="flex items-center">
              <BsGraphUpArrow className="text-xl text-[#48B07D]" />
            </div>
            <span className="text-2xl font-bold text-slate-900">{part.totalSold || 0}</span>
          </div>

          {/* Last Restocked */}
          <div className="flex flex-col justify-between py-8 pl-3 rounded-3xl bg-rv-partOrange h-44 ">
            <span className="text-sm font-medium text-slate-500">Last Restocked</span>
            <div className="flex items-center">
              <BsCalendar2EventFill className="text-xl text-[#D46E52]" />
            </div>
            <span className="text-md font-bold text-slate-900">
              {part.updatedAt ? new Date(part.updatedAt).toLocaleDateString() : (part.createdAt ? new Date(part.createdAt).toLocaleDateString() : "-")}
            </span>
          </div>

          {/* Revenue */}
          <div className="flex flex-col justify-between py-8 pl-3 rounded-3xl bg-rv-partBlue h-44 ">
            <span className="text-sm font-medium text-slate-500">Revenue</span>
            <div className="flex items-center">
              <BsCurrencyDollar className="text-xl text-[#1E9DCE]" />
            </div>
            <span className="text-lg font-bold text-slate-900">
              ${Number(part.revenue || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
