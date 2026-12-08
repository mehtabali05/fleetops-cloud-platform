import React, { useState } from 'react';
import { 
  User, 
  CalendarDays, 
  BusFront, 
  Wrench, 
  CheckCircle2, 
  Check
} from 'lucide-react';

// --- Mock ShadCN Components ---
const Card = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-slate-200 ${className}`}>{children}</div>
);
const Badge = ({ children, variant = "default" }: { children: React.ReactNode, variant?: "default" | "success" }) => {
  const styles = variant === "success" 
    ? "bg-emerald-100 text-emerald-700 border-emerald-200" 
    : "bg-slate-100 text-slate-700 border-slate-200";
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles} flex items-center gap-1 w-fit`}>
      {children}
    </span>
  );
};
const Label = ({ children }: { children: React.ReactNode }) => (
  <label className="text-sm font-medium text-slate-700 mb-1.5 block">{children}</label>
);
const Input = ({ placeholder }: { placeholder?: string }) => (
  <input type="text" className="w-full h-10 px-3 rounded-md border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm" placeholder={placeholder} />
);
// ------------------------------

export default function CheckInInspection() {
  const [activeTab, setActiveTab] = useState<'check-in' | 'check-out'>('check-in');

  return (
    <div className="min-h-screen text-slate-800">
      <div className=" space-y-6">
    
        {/* Section 1: Reservation Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6 shadow-none!">
            <h3 className="text-blue-900 font-bold mb-4">Reservation Details</h3>
            <div className="space-y-6">
              <DetailItem 
                icon={<User className="h-4 w-4" />}
                label="Customer"
                value="Michael Anderson"
              />
              <DetailItem 
                icon={<BusFront className="h-4 w-4" />}
                label="RV Vehicle"
                value="Bear Mountain 32' Class A"
              />
            </div>
          </Card>
          <Card className="p-6 pt-12 shadow-none!"> {/* Added padding top to align with left card visually */}
            <div className="space-y-6">
              <DetailItem 
                icon={<CalendarDays className="h-4 w-4" />}
                label="Rental Period"
                value="Jan 15, 2026 - Jan 22, 2026"
              />
              <DetailItem 
                icon={<Wrench className="h-4 w-4" />}
                label="Original Technician"
                value="John Smith"
              />
            </div>
          </Card>
        </div>

        {/* Section 2: Before vs After Comparison */}
        <div className='bg-white rounded-xl p-4'>
          <h3 className="text-lg font-bold text-blue-900 mb-4">Before vs After Comparison</h3>
          
          {/* Toggle Switch */}
          <div className="bg-slate-100 p-1 rounded-full flex mb-6">
            <button 
              onClick={() => setActiveTab('check-in')}
              className={`flex-1 py-2 text-sm font-semibold rounded-full transition-all ${activeTab === 'check-in' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500'}`}
            >
              Check-In Inspection
            </button>
            <button 
              onClick={() => setActiveTab('check-out')}
              className={`flex-1 py-2 text-sm font-semibold rounded-full transition-all ${activeTab === 'check-out' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500'}`}
            >
              Check-Out Inspection
            </button>
          </div>

          {/* Comparison Table */}
          <div className="space-y-3">
             <div className="grid grid-cols-12 px-4 text-sm font-semibold text-slate-500 mb-2">
                <div className="col-span-4">Item</div>
                <div className="col-span-3">Check-Out Status</div>
                <div className="col-span-5">Notes</div>
             </div>

             <ComparisonRow item="Exterior body condition" status="passed" note="No visible damage" />
             <ComparisonRow item="Tire condition" status="passed" note="All tires 35 PSI" />
             <ComparisonRow item="Awning Functionality" status="passed" note="Extends and retracts smoothly" />
          </div>
        </div>

        {/* Section 3: Damage Reports */}
        <div className="mt-8 bg-white rounded-xl p-4">
            <h3 className="text-lg font-bold text-blue-900 mb-1">Damage Reports</h3>
            <p className="text-slate-500 text-sm mb-6">Document any new damage or issues found during check-in</p>

            <Card className="p-6 bg-slate-50 border-dashed border-2 border-slate-200 shadow-none">
                <h4 className="text-blue-900 font-bold mb-4">Add New Damage Report</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                        <Label>Area/Location</Label>
                        <Input placeholder="e.g., Front bumper, Interior wall" />
                    </div>
                    <div>
                        <Label>Severity</Label>
                        <select className="w-full h-10 px-3 rounded-md border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white">
                            <option>Active</option>
                            <option>Minor</option>
                            <option>Critical</option>
                        </select>
                    </div>
                </div>

                <div className="mb-4">
                    <Label>Description</Label>
                    <textarea 
                        className="w-full h-24 px-3 py-2 rounded-md border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none text-sm"
                        placeholder="Describe the damage in detail"
                    ></textarea>
                </div>

                <div className="flex items-center gap-2 mb-6">
                    <input type="checkbox" id="maintenance" className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                    <label htmlFor="maintenance" className="text-sm font-medium text-slate-700">Flag for maintenance follow-up</label>
                </div>

                <button className="w-full bg-slate-800 hover:bg-slate-900 text-white py-2.5 rounded-lg text-sm font-semibold transition-colors">
                    Add Damage Report
                </button>
            </Card>

            {/* Empty State / Status */}
            <div className="flex flex-col items-center justify-center py-8">
                <div className="h-16 w-16 bg-emerald-100 rounded-full flex items-center justify-center mb-3">
                    <CheckCircle2 className="h-8 w-8 text-emerald-600" />
                </div>
                <h4 className="font-bold text-slate-800">No damage reported</h4>
                <p className="text-slate-500 text-sm">Add a damage report if you find any issues</p>
            </div>
        </div>

        {/* Section 4: Completion */}
        <div className="space-y-6 bg-white rounded-xl p-4">
            <h3 className="text-lg font-bold text-blue-900">Completion & Digital Acknowledgment</h3>

            <div className="bg-blue-50 border border-blue-100 rounded-xl p-6">
                <h4 className="font-bold text-blue-900 mb-4">Inspection Summary</h4>
                <ul className="space-y-2 text-sm text-blue-800">
                    <li className="flex items-center gap-2">• Check-out items reviewed: 4</li>
                    <li className="flex items-center gap-2">• Damage reports filed: 0</li>
                    <li className="flex items-center gap-2">• Maintenance flags: 0</li>
                </ul>
            </div>

            <div>
                <Label>Customer Signature / Acknowledgment</Label>
                <div className="mt-2">
                    <Input placeholder="Type full name to acknowledge" />
                </div>
                <p className="text-xs text-slate-400 mt-2">By signing, the customer acknowledges the condition report.</p>
            </div>

            <button className="w-full bg-emerald-500 hover:bg-emerald-600 text-white py-3 rounded-lg font-bold flex items-center justify-center gap-2 transition-colors shadow-sm">
                <CheckCircle2 className="h-5 w-5" />
                Complete Check-In Inspection
            </button>
        </div>

      </div>
    </div>
  );
}

// --- Helper Components ---

function DetailItem({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <div className="flex gap-4 items-center">
      <div className="h-8 w-8 bg-slate-100 rounded-full flex items-center justify-center text-slate-500">
        {icon}
      </div>
      <div>
        <p className="text-xs text-slate-500">{label}</p>
        <p className="font-semibold text-slate-900 text-sm">{value}</p>
      </div>
    </div>
  );
}

function ComparisonRow({ item, note }: { item: string, status: string, note: string }) {
    return (
        <Card className="grid grid-cols-12 items-center p-4 border-none shadow-sm bg-white">
            <div className="col-span-4 font-semibold text-sm text-slate-800">{item}</div>
            <div className="col-span-3">
                <Badge variant="success">
                    <Check className="h-3 w-3" /> Passed
                </Badge>
            </div>
            <div className="col-span-5 text-sm text-slate-500">{note}</div>
        </Card>
    )
}