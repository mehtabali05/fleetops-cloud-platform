import React from 'react';
import {
    FileText,
    Pencil,
    Copy,
    Trash2
} from 'lucide-react';
import { TemplateEditor } from './templateeditor';

// --- Mock Data ---
const templates = [
    {
        id: 1,
        title: "Standard Check-Out Inspection",
        status: "Active",
        type: "Check-Out",
        typeColor: "blue", // Helper for styling
        items: [
            "3 checklist items",
            "3 required",
            "1 with photo requirement"
        ]
    },
    {
        id: 2,
        title: "Standard Check-Out Inspection", // Based on image text
        status: "Active",
        type: "Cleaning",
        typeColor: "purple",
        items: [
            "2 checklist items",
            "2 required",
            "2 with photo requirement"
        ]
    }
];

// --- Mock ShadCN Components ---
const Card = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
    <div className={`bg-white rounded-xl shadow-sm border border-slate-200 ${className}`}>{children}</div>
);

const Badge = ({ children, variant = "default" }: { children: React.ReactNode, variant?: "default" | "success" | "blue" | "purple" }) => {
    const styles = {
        default: "bg-slate-100 text-slate-700",
        success: "bg-green-100 text-green-700",
        blue: "bg-blue-100 text-blue-700",
        purple: "bg-purple-100 text-purple-700"
    };

    return (
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${styles[variant]} inline-block`}>
            {children}
        </span>
    );
};

const ButtonOutline = ({ icon: Icon, label, variant = "default" }: { icon: any, label: string, variant?: "default" | "danger" }) => {
    const colorClass = variant === "danger"
        ? "text-red-500 hover:bg-red-50 border-red-200 hover:border-red-300"
        : "text-slate-700 hover:bg-slate-50 border-slate-200 hover:border-slate-300";

    return (
        <button className={`flex items-center justify-center gap-2 px-4 py-2 bg-white border rounded-lg text-sm font-medium transition-all flex-1 ${colorClass}`}>
            <Icon className="h-4 w-4" />
            {label}
        </button>
    );
};

interface ChecklistProps {
    isCreating?: boolean;
    onCancel?: () => void;
}

// --------------------------------------------------------------------------------

export default function Checklist({ isCreating = false, onCancel = () => { } }: ChecklistProps) {
    return (
        <div className="min-h-screen text-slate-800">
            <div className=" mx-auto">

                {/* Main Layout: 2 Columns */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-100px)]">

                    {/* Left Column: Template List (Takes up 5 columns on large screens) */}
                    <div className="bg-white p-4 rounded-xl lg:col-span-5 flex flex-col gap-4">
                        <h2 className="text-lg font-bold text-blue-900 mb-2">Available Templates ({templates.length})</h2>

                        <div className="space-y-4 overflow-y-auto pr-2 custom-scrollbar">
                            {templates.map((template) => (
                                <Card key={template.id} className="p-5 hover:shadow-md transition-shadow">

                                    {/* Card Header */}
                                    <div className="flex justify-between items-start mb-3">
                                        <h3 className="font-semibold text-slate-900">{template.title}</h3>
                                        <Badge variant="success">{template.status}</Badge>
                                    </div>

                                    {/* Template Type Tag */}
                                    <div className="mb-4">
                                        <Badge variant={template.typeColor as any}>{template.type}</Badge>
                                    </div>

                                    {/* Stats List */}
                                    <ul className="space-y-2 mb-6">
                                        {template.items.map((item, index) => (
                                            <li key={index} className="text-sm text-slate-500 flex items-center gap-2">
                                                <span className="w-1 h-1 rounded-full bg-slate-400"></span>
                                                {item}
                                            </li>
                                        ))}
                                    </ul>

                                    {/* Action Buttons */}
                                    <div className="flex gap-3">
                                        <ButtonOutline icon={Pencil} label="Edit" />
                                        <ButtonOutline icon={Copy} label="Duplicate" />
                                        <ButtonOutline icon={Trash2} label="Delete" variant="danger" />
                                    </div>
                                </Card>
                            ))}
                        </div>
                    </div>

                    {/* Right Column: Empty State / Editor Area (Takes up 7 columns) */}
                    <div className="lg:col-span-7">
                        {isCreating ? (
                            // SHOW FORM WHEN ACTIVE
                            <TemplateEditor onCancel={onCancel} />
                        ) : (
                            <Card className="h-full flex flex-col items-center justify-center p-12 text-center bg-white border-dashed border-2">
                                <div className="bg-slate-100 p-6 rounded-2xl mb-6">
                                    <FileText className="h-12 w-12 text-slate-400" />
                                </div>
                                <h3 className="text-xl font-bold text-slate-800 mb-2">Select a template to edit</h3>
                                <p className="text-slate-500 max-w-sm">
                                    Choose a template from the list or create a new one to manage your inspection criteria.
                                </p>
                            </Card>
                        )}
                    </div>

                </div>
            </div>
        </div>
    );
}