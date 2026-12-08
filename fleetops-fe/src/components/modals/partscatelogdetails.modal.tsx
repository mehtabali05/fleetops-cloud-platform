import { ShoppingCart } from "lucide-react";
import { axios } from "@/configs/axios.config";
import toast from "react-hot-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const PartCatelogDetailsModal = ({ part }: any) => {
  const handleRequestReplacement = async () => {
    try {
      await axios.post("/part-requests/replacement", {
        partInventoryId: part.id,
        partName: part.name,
        reason: "Customer requested replacement from catalog",
      });
      toast.success("Replacement request sent to admin");
    } catch (error) {
      toast.error("Failed to send replacement request");
    }
  };
  return (
    <Dialog>
      {/* TRIGGER: This is the button that appears in your Card Footer */}
      <DialogTrigger asChild>
        <button className="text-blue-500 text-xs font-bold hover:underline transition-all cursor-pointer">
          View Details
        </button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-150 border-none p-10 rounded-[40px] gap-0 outline-none">
        <DialogHeader className="text-left space-y-1 mb-6">
          <DialogTitle className="text-2xl font-bold text-[#1E3A5F]">
            {part.name}
          </DialogTitle>
          <p className="text-sm text-slate-400 font-medium">
            Part #: {part.partId}
          </p>
        </DialogHeader>

        {/* Featured Image */}
        <div className="w-full h-44 rounded-[24px] overflow-hidden mb-8">
          <img
            src={part.imageUrl}
            alt={part.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Metadata Row: Category & Price */}
        <div className="flex justify-between items-end mb-6">
          <div className="space-y-2">
            <p className="text-[12px] text-slate-400 font-bold uppercase tracking-wide">Category</p>
            <Badge className="bg-[#DBEAFE] text-[#1E40AF] rounded-full px-5 py-1 text-[12px] font-bold border-none shadow-none">
              {part.category}
            </Badge>
          </div>
          <div className="text-right space-y-1">
            <p className="text-[12px] text-slate-400 font-bold uppercase tracking-wide">Price</p>
            <p className="text-2xl font-bold text-slate-800">{part.salePrice}</p>
          </div>
        </div>

        {/* Description */}
        <p className="text-lg font-bold text-slate-700 mb-8 leading-tight">
          {part.description}
        </p>

        {/* Availability */}
        <div className="space-y-2 mb-10">
          <p className="text-[12px] text-slate-400 font-bold uppercase tracking-wide">Availability</p>
          <Badge className="bg-[#DCFCE7] text-[#166534] rounded-full px-5 py-1.5 text-[12px] font-bold border-none shadow-none">
            In Stock-Ships within 2-3 days
          </Badge>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4">
          <Button className="flex-[1.2] bg-[#AEE4F2] hover:bg-[#92d3e4] text-[#1E3A5F] font-bold h-16 rounded-2xl border-none shadow-none flex items-center justify-center gap-3 text-base cursor-pointer">
            <ShoppingCart className="size-5 fill-current" />
            Order Now
          </Button>
          <Button
            variant="outline"
            onClick={handleRequestReplacement}
            className="flex-1 h-16 rounded-2xl border-2 border-slate-200 text-[#1E3A5F] font-bold text-base hover:bg-slate-50 transition-all cursor-pointer"
          >
            Request Replacement
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PartCatelogDetailsModal;