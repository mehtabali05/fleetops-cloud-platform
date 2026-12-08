import React, { useState } from 'react';
import { 
  FileText, 
  User, 
  BusFront, 
  MapPin, 
  CalendarDays, 
  DollarSign, 
  CheckCircle2, 
  Eye,
  Info
} from 'lucide-react';

// --- Mock Data ---
const checklistData = {
  exterior: [
    { id: 1, label: "Check exterior body for damage", status: "No visible damage", required: true },
    { id: 2, label: "Inspect all tires", status: "All tires 35 PSI", required: false },
    { id: 3, label: "Verify awning functionality", status: "Extends and retracts smoothly", required: true },
    { id: 4, label: "Check slide-out operation", status: "All slides working", required: false },
  ],
  interior: [
    { id: 5, label: "Check all appliances", status: "All tested and working", required: false },
    { id: 6, label: "Verify HVAC system", status: "AC and heat functional", required: false },
    { id: 7, label: "Test water pump and plumbing", status: "No leaks detected", required: true },
    { id: 8, label: "Inspect furniture condition", status: "Clean, no damage", required: false },
  ],
  systems: [
    { id: 9, label: "Verify propane tank level", status: "Tank A: 75%", required: true },
    { id: 10, label: "Test battery charge/load", status: "12.6V fully charged", required: true },
    { id: 11, label: "Check generator operation", status: "Runs smoothly", required: false },
  ],
  safety: [
    { id: 12, label: "Verify fire extinguisher", status: "Present and charged", required: true },
    { id: 13, label: "Check smoke detector", status: "Functional", required: true },
    { id: 14, label: "Verify CO detector", status: "Functional", required: true },
  ]
};

const mediaData = [
  { id: 1, name: "exterior-front-view.jpg", date: "Jan 15, 2026 10:30 AM", user: "John Smith", tag: "Check-Out", src: "/api/placeholder/400/300" },
  { id: 2, name: "exterior-side-view.jpg", date: "Jan 15, 2026 10:31 AM", user: "John Smith", tag: "Check-Out", src: "/api/placeholder/400/300" },
  { id: 3, name: "interior-living-area.jpg", date: "Jan 15, 2026 10:32 AM", user: "John Smith", tag: "Check-Out", src: "/api/placeholder/400/300" },
  { id: 4, name: "dashboard-odometer.jpg", date: "Jan 15, 2026 10:34 AM", user: "John Smith", tag: "Check-Out", src: "/api/placeholder/400/300" },
  { id: 5, name: "exterior-rear.jpg", date: "Jan 15, 2026 10:35 AM", user: "John Smith", tag: "Check-Out", src: "/api/placeholder/400/300" },
  { id: 6, name: "bathroom-sink.jpg", date: "Jan 15, 2026 10:36 AM", user: "John Smith", tag: "Check-Out", src: "/api/placeholder/400/300" },
  { id: 7, name: "tire-tread-depth.jpg", date: "Jan 15, 2026 10:38 AM", user: "John Smith", tag: "Check-Out", src: "/api/placeholder/400/300" },
  { id: 8, name: "roof-condition.jpg", date: "Jan 15, 2026 10:40 AM", user: "John Smith", tag: "Check-Out", src: "/api/placeholder/400/300" },
];

// --- Mock Components ---
const Card = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`bg-white rounded-xl  border border-slate-200 ${className}`}>{children}</div>
);

const Badge = ({ children, className="" }: { children: React.ReactNode, className?: string }) => (
  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${className}`}>
    {children}
  </span>
);

export default function ContractEvidence() {
  const [activeTab, setActiveTab] = useState<'checkout' | 'checkin'>('checkout');
//   const [mediaTab, setMediaTab] = useState<'all' | 'checkout' | 'checkin'>('all');

  return (
    <div className="min-h-screen text-slate-800">
      <div className="space-y-6">

        {/* 1. Contract Summary Header */}
        <Card className="p-6">
          <div className="flex justify-between items-start mb-6">
            <h2 className="text-lg font-bold text-blue-900">Contract Summary</h2>
            <span className="bg-emerald-500 text-white px-3 py-1 rounded-full text-xs font-bold ">Completed</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-6 gap-x-12">
            <SummaryItem 
              icon={<FileText className="h-4 w-4" />} 
              label="Reservation ID" 
              value="RES-2026-001234" 
            />
             <SummaryItem 
              icon={<BusFront className="h-4 w-4" />} 
              label="RV Vehicle" 
              value="Bear Mountain 32' Class A"
              subValue="VIN: 1FDEE3FL9HDC12345" 
            />
             <SummaryItem 
              icon={<CalendarDays className="h-4 w-4" />} 
              label="Rental Period" 
              value="Jan 15 - Jan 22, 2026"
              subValue="Check-In: 10:00 AM" 
            />
            <SummaryItem 
              icon={<User className="h-4 w-4" />} 
              label="Customer" 
              value="Michael Anderson"
              subValue="michael.anderson@email.com" 
            />
            <SummaryItem 
              icon={<MapPin className="h-4 w-4" />} 
              label="Branch" 
              value="Denver, CO" 
            />
            <SummaryItem 
              icon={<DollarSign className="h-4 w-4" />} 
              label="Total Contract Value" 
              value="$2,400.00" 
            />
          </div>
        </Card>

        {/* 2. Inspection Records Section */}
        <div>
           <h3 className="text-lg font-bold text-blue-900 mb-4">Inspection Records</h3>
           
           {/* Custom Tab Switcher */}
           <div className="bg-white rounded-full p-1 inline-flex border border-slate-200 mb-6 w-full md:w-auto ">
              <button 
                onClick={() => setActiveTab('checkout')}
                className={`px-6 py-2 rounded-full text-sm font-semibold transition-all ${activeTab === 'checkout' ? 'bg-slate-800 text-white shadow' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Check-Out Inspection
              </button>
              <button 
                onClick={() => setActiveTab('checkin')}
                className={`px-6 py-2 rounded-full text-sm font-semibold transition-all ${activeTab === 'checkin' ? 'bg-slate-800 text-white shadow' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Check-In Inspection
              </button>
           </div>

           <Card className="p-8">
              <div className="mb-8">
                 <h2 className="text-xl font-bold text-slate-800 mb-1">Check-Out Inspection Summary</h2>
                 <p className="text-sm text-slate-500">Completed by <span className="font-semibold text-slate-700">John Smith (Technician)</span> on Jan 15, 2026 10:30 AM</p>
              </div>

              {/* Stats Row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
                 <StatBox label="Total Items" value="17" color="text-orange-500" />
                 <StatBox label="Completed" value="17" color="text-blue-500" />
                 <StatBox label="Total Damage" value="0" color="text-emerald-500" />
              </div>

              {/* Checklist Sections */}
              <div className="space-y-8">
                 <ChecklistSection title="Exterior" items={checklistData.exterior} />
                 <ChecklistSection title="Interior" items={checklistData.interior} />
                 <ChecklistSection title="Systems" items={checklistData.systems} />
                 <ChecklistSection title="Safety" items={checklistData.safety} />
              </div>

              {/* General Notes */}
              <div className="mt-8 bg-slate-50 border border-slate-100 rounded-lg p-4">
                 <h4 className="text-sm font-bold text-slate-800 mb-2">General Notes</h4>
                 <p className="text-sm text-blue-700 font-medium">All systems operational. Vehicle in excellent condition.</p>
              </div>
           </Card>
        </div>

        {/* 3. Media Evidence Section */}
        <div className='bg-white rounded-xl p-6'>
           <div className="flex justify-between items-end mb-4">
              <h3 className="text-lg font-bold text-blue-900">Media Evidence (8 Files)</h3>
              <button className="text-sm font-semibold text-slate-600 border border-slate-200 bg-white px-3 py-1.5 rounded-lg hover:bg-slate-50 flex items-center gap-2 ">
                 <Eye className="h-4 w-4" /> View All
              </button>
           </div>

           {/* Media Tabs */}
           <div className="flex gap-6 border-b border-slate-200 mb-6">
              {['All Media (8)', 'Check-Out (8)', 'Check-In (0)'].map((tab, i) => (
                 <button key={i} className={`pb-3 text-sm font-medium border-b-2 transition-colors ${i === 0 ? 'border-slate-800 text-slate-800' : 'border-transparent text-slate-400 hover:text-slate-600'}`}>
                    {tab}
                 </button>
              ))}
           </div>

           {/* Media Grid */}
           <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {mediaData.map((file) => (
                 <div key={file.id} className="group bg-white rounded-lg border border-slate-200 overflow-hidden hover:shadow-md transition-all cursor-pointer">
                    <div className="h-32 bg-slate-200 relative overflow-hidden">
                       {/* Placeholder for Image */}
                       <img src={file.src} alt={file.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    </div>
                    <div className="p-3">
                       <h5 className="text-xs font-bold text-slate-800 truncate mb-1">{file.name}</h5>
                       <p className="text-[10px] text-slate-500 mb-2">{file.date} <br/> By: {file.user}</p>
                       <span className="inline-block text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">{file.tag}</span>
                    </div>
                 </div>
              ))}
           </div>
        </div>

        {/* 4. Footer Legal Notice */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 flex gap-3 items-start">
           <Info className="h-5 w-5 text-slate-400 shrink-0 mt-0.5" />
           <div>
              <h5 className="text-sm font-bold text-blue-900 mb-1">Legal Documentation Notice</h5>
              <p className="text-xs text-slate-500 leading-relaxed">
                 This document contains complete inspection records, media evidence, and customer acknowledgments for the referenced rental contract. 
                 All data is timestamped and associated with verified user accounts. This document is suitable for insurance claims, legal proceedings, and audit purposes.
              </p>
              <p className="text-[10px] text-slate-400 mt-2">Generated: 1/15/2026 12:00:00 PM | System ID: RV-Mgmt-Platform</p>
           </div>
        </div>

      </div>
    </div>
  );
}

// --- Helper Components ---

function SummaryItem({ icon, label, value, subValue }: { icon: any, label: string, value: string, subValue?: string }) {
   return (
      <div className="flex items-start gap-3">
         <div className="h-8 w-8 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 shrink-0">
            {icon}
         </div>
         <div>
            <p className="text-xs text-slate-400 font-medium mb-0.5">{label}</p>
            <p className="text-sm font-bold text-slate-900">{value}</p>
            {subValue && <p className="text-xs text-slate-500 mt-0.5">{subValue}</p>}
         </div>
      </div>
   );
}

function StatBox({ label, value, color }: { label: string, value: string, color: string }) {
   return (
      <div className="bg-slate-50 rounded-lg p-4 border border-slate-100">
         <p className="text-xs font-medium text-slate-500 mb-1">{label}</p>
         <p className={`text-2xl font-bold ${color}`}>{value}</p>
      </div>
   );
}

function ChecklistSection({ title, items }: { title: string, items: any[] }) {
   return (
      <div>
         <h4 className="text-blue-900 font-bold mb-3">{title}</h4>
         <div className="space-y-3">
            {items.map((item) => (
               <div key={item.id} className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                  <div className="flex-1">
                     <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-slate-800">{item.label}</span>
                        {item.required && <Badge className="bg-slate-100 text-slate-600">Required</Badge>}
                     </div>
                     <p className="text-xs text-slate-500 mt-0.5">{item.status}</p>
                  </div>
               </div>
            ))}
         </div>
      </div>
   );
}