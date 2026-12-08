import { X, Save, Plus, Trash2, Video, Image as ImageIcon } from 'lucide-react';

export const TemplateEditor = ({ onCancel }: { onCancel: () => void }) => {
  return (
    <div className="h-full flex flex-col bg-white rounded-xl  shadow-sm border border-slate-200 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-100">
        <h3 className="text-lg font-bold text-blue-900">Template Settings</h3>
        <div className="flex gap-2">
          <button onClick={onCancel} className="px-3 py-1.5 text-sm font-medium text-slate-600 border border-slate-200 rounded-md hover:bg-slate-50 flex items-center gap-1">
            <X className="h-4 w-4" /> Cancel
          </button>
          <button className="px-3 py-1.5 text-sm font-medium text-white bg-slate-800 rounded-md hover:bg-slate-900 flex items-center gap-1">
            <Save className="h-4 w-4" /> Save Template
          </button>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 p-6 space-y-8 ">
        
        {/* Section 1: Basic Info */}
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">Template Name</label>
            <input type="text" defaultValue="Deep Cleaning Checklist" className="w-full bg-slate-50 border border-slate-100 rounded-lg px-3 py-2 text-sm focus:outline-blue-500" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">Template Type</label>
            <select className="w-full bg-slate-50 border border-slate-100 rounded-lg px-3 py-2 text-sm focus:outline-blue-500">
              <option>Check-Out</option>
              <option>Check-In</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" defaultChecked className="rounded border-slate-300 text-slate-800 focus:ring-slate-800" />
            <span className="text-sm text-slate-600">Active (available for use)</span>
          </div>
        </div>

        {/* Section 2: Assignment Rules */}
        <div>
          <h4 className="font-bold text-blue-900 mb-1">Assignment Rules</h4>
          <p className="text-xs text-slate-500 mb-4">Specify when this template should be used</p>
          
          <div className="grid grid-cols-3 gap-6">
            <CheckboxGroup title="RV Types" items={['Class A', 'Class B', 'Class C', 'Traveler Trailer', 'Fifth Wheel']} />
            <CheckboxGroup title="Services Types" items={['Rental', 'Service', 'Maintenance', 'Cleaning']} />
            <CheckboxGroup title="Branches" items={['All Branches', 'Phoenix', 'Seattle', 'Austin']} />
          </div>
        </div>

        {/* Section 3: Checklist Items */}
        <div>
           <h4 className="font-bold text-blue-900 mb-4">Checklist Items (3)</h4>
           
           {/* Add New Item Box */}
           <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 mb-6">
              <span className="text-sm font-semibold text-slate-700 block mb-3">Add New Item</span>
              <div className="grid grid-cols-2 gap-3 mb-3">
                 <div>
                    <label className="text-xs font-bold text-slate-800 mb-1 block">Item Name</label>
                    <input placeholder="Deep Cleaning Checklist" className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm" />
                 </div>
                 <div>
                    <label className="text-xs font-bold text-slate-800 mb-1 block">Category</label>
                    <input placeholder="e.g., Exterior, Interior" className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm" />
                 </div>
              </div>
              
              <div className="flex gap-4 mb-4">
                 <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                    <input type="checkbox" className="rounded border-slate-300" /> Required
                 </label>
                 <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                    <input type="checkbox" className="rounded border-slate-300" /> <ImageIcon className="h-3 w-3" /> Required Photo
                 </label>
                 <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                    <input type="checkbox" className="rounded border-slate-300" /> <Video className="h-3 w-3" /> Required Video
                 </label>
              </div>

              <button className="w-full bg-slate-800 text-white rounded-lg py-2 text-sm font-medium flex items-center justify-center gap-2 hover:bg-slate-900">
                 <Plus className="h-4 w-4" /> Add Item
              </button>
           </div>

           {/* List of Items */}
           <div className="space-y-3">
              <ChecklistItem number={1} title="Check exterior body for damage" tag="Exterior" badges={['Required', 'Photo']} />
              <ChecklistItem number={2} title="Inspect all tires" tag="Exterior" badges={['Required']} />
              <ChecklistItem number={3} title="Verify all appliances" tag="Interior" badges={['Required']} />
           </div>
        </div>
      </div>
    </div>
  );
};

// --- Helpers for the Form ---
const CheckboxGroup = ({ title, items }: { title: string, items: string[] }) => (
  <div className="space-y-2">
    <h5 className="text-xs font-bold text-blue-800 mb-2">{title}</h5>
    {items.map(item => (
      <label key={item} className="flex items-center gap-2 text-xs font-medium text-slate-700">
        <input type="checkbox" defaultChecked className="rounded border-slate-300 text-slate-800 focus:ring-0" />
        {item}
      </label>
    ))}
  </div>
);

const ChecklistItem = ({ number, title, tag, badges }: { number: number, title: string, tag: string, badges: string[] }) => (
  <div className="bg-white border border-slate-100 rounded-xl p-4 flex justify-between items-start group hover:border-slate-300 transition-colors">
     <div>
        <div className="flex items-center gap-2 mb-2">
           <span className="text-sm font-semibold text-slate-800">{number}. {title}</span>
           {badges.includes('Required') && <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[10px] font-bold">Required</span>}
        </div>
        <div className="flex items-center gap-2">
           <span className="bg-slate-50 border border-slate-100 text-slate-500 px-2 py-0.5 rounded-full text-[10px]">{tag}</span>
           {badges.includes('Photo') && (
              <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full text-[10px] flex items-center gap-1">
                 <ImageIcon className="h-3 w-3" /> Exterior
              </span>
           )}
        </div>
     </div>
     <button className="text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity">
        <Trash2 className="h-4 w-4" />
     </button>
  </div>
);