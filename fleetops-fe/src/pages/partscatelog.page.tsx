import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import PartCatelogDetailsModal from "@/components/modals/partscatelogdetails.modal";
import { usePartsInventory } from "@/hooks/usePartInventoryQueries";
import type { PartInventory } from "@/services/partsinventory.service";

const PartCard = ({ part }: { part: PartInventory }) => {
  return (
    <div className="bg-white rounded-[24px] overflow-hidden border border-[#EFEFEF] transition-all group">
      {/* Product Image */}
      <div className="h-48 overflow-hidden bg-slate-100">
        <img
          src={part?.imageUrl || ""}
          alt={part.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div> 

      <div className="p-5 space-y-4">
        {/* Header: Title & Status */}
        <div className="flex justify-between items-start gap-2">
          <h3 className="font-bold text-slate-800 text-base leading-tight">
            {part.name}
          </h3>
          <Badge
            className={cn(
              "rounded-full px-3 py-0.5 text-[10px] font-bold border-none shadow-none",
              part.status === "in stock" ? "bg-[#DCFCE7] text-[#166534]" : "bg-slate-100 text-slate-500"
            )}
          >
            {part.status}
          </Badge>
        </div>

        {/* Category Tag */}
        <Badge className="bg-[#DBEAFE] text-[#1E40AF] rounded-lg px-3 py-0.5 text-[10px] font-bold border-none shadow-none">
          {part.category}
        </Badge>

        <div className="space-y-1">
          <p className="text-[12px] text-slate-400 font-medium leading-relaxed">
            {/* {part.description} */}
          </p>
          <p className="text-[12px] text-slate-400 font-medium">
            Part #: <span className="text-slate-500">{part.partId}</span>
          </p>
        </div>

        {/* Footer: Price & Modal Trigger */}
        <div className="flex justify-between items-center pt-2 border-t border-[#EFEFEF]">
          <p className="text-lg font-bold text-slate-800">{part.salePrice}</p>

          {/* THE MODAL COMPONENT (Trigger is built-in) */}
          <PartCatelogDetailsModal part={part} />

        </div>
      </div>
    </div>
  );
};

export const PartsCatelogsPage = () => {
  const [searchParams] = useSearchParams();
  const { data: parts = [], isLoading, error } = usePartsInventory()
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [category,setCategory] = useState("all");

  useEffect(() => {
    const search = searchParams.get("search") || "";
    setSearchQuery(search);
  }, [searchParams]);


  const filteredParts = parts.filter((part) =>{ 
    const matchesSearch = part.name.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesCategory = 
    category === "all" || 
    part.category.toLowerCase() === category.toLowerCase();

      return matchesSearch && matchesCategory;
    }
  );

  if (isLoading) return <p>Loading...</p>;
  if (error) return <p>Error loading parts data</p>;
  return (
    <div className="w-full min-h-screen space-y-8">

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-xl p-4 flex gap-4 items-center">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-slate-300" />
          <Input
            placeholder="Search parts by name, part number, or description"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 h-14 bg-[#F1F5F9]/50 border-none rounded-2xl shadow-none placeholder:text-slate-400 font-medium"
          />
        </div>

        <Select 
          value={category}
          onValueChange={(value) => {
            setCategory(value);
          }}
        >
          <SelectTrigger className="w-45 h-14 bg-[#F1F5F9]/50 border-none rounded-2xl shadow-none font-semibold text-slate-600 px-6">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent className="rounded-xl border-slate-100">
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="lighting">Lighting</SelectItem>
            <SelectItem value="plumbing">Plumbing</SelectItem>
            <SelectItem value="electric">Electric</SelectItem>
            <SelectItem value="appliances">Appliances</SelectItem>
            <SelectItem value="brakes">Brakes</SelectItem>
            <SelectItem value="towing">Towing</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Parts Grid */}
      <div className="bg-white p-6 rounded-2xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredParts.map((part: any, index: number) => (
          <PartCard key={index} part={part} />
        ))}
      </div>
    </div>
  );
};

export default PartsCatelogsPage;