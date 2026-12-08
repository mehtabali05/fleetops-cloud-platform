import React, { useState } from 'react';
import {
    Clock,
    MapPin,
    User,
    CalendarDays,
    BusFront,
    Check,
    Camera,
    ClipboardCheck,
    Download,
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import CheckInInspection from '@/components/clockinout/checkininspection';
import Checklist from '@/components/clockinout/checklist';
import { Button } from '@/components/ui/button';
import { BiSolidPlusSquare } from 'react-icons/bi';
import ContractEvidence from '@/components/clockinout/contractevidence';
import { IoMdPrint } from 'react-icons/io';

// --- Mock ShadCN Components (if you have them installed, import them instead) ---
const Card = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
    <div className={`bg-white rounded-xl shadow-sm border border-slate-200 ${className}`}>{children}</div>
);
const Badge = ({ children }: { children: React.ReactNode }) => (
    <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-xs font-semibold">{children}</span>
);
const Separator = ({ className = "" }: { className?: string }) => (
    <div className={`h-px bg-slate-200 w-full ${className}`}></div>
);
// --------------------------------------------------------------------------------

export default function CheckoutInspectionPage() {

    const [isCreatingTemplate, setIsCreatingTemplate] = useState(false);


    return (
        <div className="min-h-screen font-sans text-slate-800">
            <div className=" mx-auto space-y-6">

                <Tabs className=' rounded-xl space-y-7'>

                    <div className='bg-white p-6 space-y-6 rounded-2xl'>
                        {/* Top Navigation Tabs */}
                        <TabsList defaultValue={"checkout"} className=" rounded-l ">
                            <TabsTrigger value='checkout' className="px-4 py-2  text-black rounded-md text-sm font-medium ">
                                Check-Out Inspection
                            </TabsTrigger>
                            <TabsTrigger value='checkin' className="px-4 py-2 text-slate-500 hover:text-slate-700 hover:bg-white/50 rounded-md text-sm font-medium transition-colors">
                                Check-In Inspection
                            </TabsTrigger>
                            <TabsTrigger value='checklist' className="px-4 py-2 text-slate-500 hover:text-slate-700 hover:bg-white/50 rounded-md text-sm font-medium transition-colors">
                                Checklist Templates
                            </TabsTrigger>
                            <TabsTrigger value='contract' className="px-4 py-2 text-slate-500 hover:text-slate-700 hover:bg-white/50 rounded-md text-sm font-medium transition-colors">
                                Contract Evidence
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value='checkout' >
                            {/* Header Section */}
                            <div className=" rounded-b-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                <div className="flex items-center gap-4">
                                    <div className="h-12 w-12 bg-sky-400 rounded-lg flex items-center justify-center shadow-sm">
                                        <Clock className="text-white h-6 w-6" />
                                    </div>
                                    <div>
                                        <h1 className="text-xl font-bold text-slate-900">Check-Out Inspection</h1>
                                        <p className="text-slate-500 text-sm">Reservation: RES-2026-001234</p>
                                    </div>
                                </div>
                                <Badge>In Progress</Badge>
                            </div>
                        </TabsContent>

                        <TabsContent value='checkin' >
                            {/* Header Section */}
                            <div className=" rounded-b-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                <div className="flex items-center gap-4">
                                    <div className="h-12 w-12 bg-sky-400 rounded-lg flex items-center justify-center shadow-sm">
                                        <Clock className="text-white h-6 w-6" />
                                    </div>
                                    <div>
                                        <h1 className="text-xl font-bold text-slate-900">Check-In Inspection</h1>
                                        <p className="text-slate-500 text-sm">Reservation: RES-2026-001234</p>
                                    </div>
                                </div>
                                <Badge>In Progress</Badge>
                            </div>
                        </TabsContent>

                        <TabsContent value='checklist' >
                            {/* Header Section */}
                            <div className=" rounded-b-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                <div className="flex items-center gap-4">

                                    <div>
                                        <h1 className="text-xl font-bold text-slate-900">Check-List Template</h1>
                                        <p className="text-slate-500 text-sm">Create and manage custom inspection checklists</p>
                                    </div>
                                </div>
                                <Button
                                    onClick={() => setIsCreatingTemplate(true)}
                                    className=' bg-rv-toggle-bg text-rv '><BiSolidPlusSquare /> Create Template</Button>
                            </div>
                        </TabsContent>

                        <TabsContent value='contract' >
                            {/* Header Section */}
                            <div className=" rounded-b-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                <div className="flex items-center gap-4">

                                    <div>
                                        <h1 className="text-xl font-bold text-slate-900">Rental Contract Evidence</h1>
                                        <p className="text-slate-500 text-sm">Complete inspection records and legal documentation</p>
                                    </div>
                                </div>
                                <div className='space-x-4' >
                                    <Button> <IoMdPrint /> Print
                                    </Button>
                                    <Button
                                        className=' bg-rv-toggle-bg text-rv '><Download /> Export PDF
                                    </Button>
                                </div>
                            </div>
                        </TabsContent>

                    </div>


                    <TabsContent value='checkout'>
                        {/* Stepper Section */}
                        <Card className="p-8 shadow-none! ">
                            <div className="flex items-center justify-between w-full max-w-4xl mx-auto">

                                {/* Step 1: Active */}
                                <StepItem
                                    icon={<BusFront className="h-5 w-5 text-yellow-700" />}
                                    label="Reservation Details"
                                    status="active"
                                />

                                <StepConnector />

                                {/* Step 2: Pending */}
                                <StepItem
                                    icon={<Check className="h-5 w-5 text-slate-400" />}
                                    label="Checklist Inspection"
                                    status="pending"
                                />

                                <StepConnector />

                                {/* Step 3: Pending */}
                                <StepItem
                                    icon={<Camera className="h-5 w-5 text-slate-400" />}
                                    label="Media Upload"
                                    status="pending"
                                />

                                <StepConnector />

                                {/* Step 4: Pending */}
                                <StepItem
                                    icon={<ClipboardCheck className="h-5 w-5 text-slate-400" />}
                                    label="Review & Complete"
                                    status="pending"
                                />
                            </div>
                        </Card>

                        {/* Reservation Details Card */}
                        <Card className="overflow-hidden shadow-none! mt-4">
                            <div className="p-8 pb-4">
                                <h2 className="text-lg font-bold text-slate-800 mb-8 text-blue-900">Reservation Details</h2>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">

                                    {/* Left Column */}
                                    <div className="space-y-10">
                                        <DetailRow
                                            icon={<BusFront className="h-5 w-5" />}
                                            label="RV Vehicle"
                                            title="Bear Mountain 32' Class A"
                                            subtext={
                                                <>
                                                    <span className="block">VIN: 1FDEE3FL9HDC12345</span>
                                                    <span className="block">Plate: CO-RV-1234</span>
                                                </>
                                            }
                                        />

                                        <DetailRow
                                            icon={<MapPin className="h-5 w-5" />}
                                            label="Branch Location"
                                            title="Denver, CO"
                                        />
                                    </div>

                                    {/* Right Column */}
                                    <div className="space-y-10">
                                        <DetailRow
                                            icon={<User className="h-5 w-5" />}
                                            label="Customer"
                                            title="Michael Anderson"
                                            subtext={
                                                <>
                                                    <span className="block">michael.anderson@email.com</span>
                                                    <span className="block">(555) 123-4567</span>
                                                </>
                                            }
                                        />

                                        <DetailRow
                                            icon={<CalendarDays className="h-5 w-5" />}
                                            label="Rental Period"
                                            title="Jan 15, 2026 - Jan 22, 2026"
                                        />
                                    </div>

                                </div>
                            </div>

                            <div className="mt-8 px-8">
                                <Separator />
                            </div>

                            <div className="bg-white p-6 px-8 flex flex-col md:flex-row justify-between text-sm text-slate-500">
                                <p>Inspection by: <span className="font-semibold text-slate-700">John Smith</span></p>
                                <p>Started: <span className="font-semibold text-slate-700">1/1/2026, 5:06:23 PM</span></p>
                            </div>
                        </Card>
                    </TabsContent>


                    <TabsContent value='checkin'>
                        <CheckInInspection />
                    </TabsContent>

                    <TabsContent value='checklist'>
                        <Checklist
                            isCreating={isCreatingTemplate}
                            onCancel={() => setIsCreatingTemplate(false)}
                        />
                    </TabsContent>

                    <TabsContent value='contract'>
                        <ContractEvidence />
                    </TabsContent>

                </Tabs>


            </div>
        </div>
    );
}

// --- Helper Components ---

function StepItem({ icon, label, status }: { icon: React.ReactNode, label: string, status: 'active' | 'pending' | 'completed' }) {
    const isPending = status === 'pending';

    return (
        <div className="flex flex-col items-center gap-3 z-10">
            <div className={`
        h-14 w-14 rounded-full flex items-center justify-center transition-colors
        ${!isPending ? 'bg-yellow-50 ring-2 ring-offset-2 ring-yellow-100' : 'bg-slate-100'}
      `}>
                {icon}
            </div>
            <span className={`text-sm font-medium ${!isPending ? 'text-slate-900' : 'text-slate-400'}`}>
                {label}
            </span>
        </div>
    );
}

function StepConnector() {
    return <div className="flex-1 h-[2px] bg-slate-200 mt-[-24px] mx-4" />;
}

function DetailRow({ icon, label, title, subtext }: { icon: React.ReactNode, label: string, title: string, subtext?: React.ReactNode }) {
    return (
        <div className="flex gap-4 items-start">
            <div className="h-10 w-10 min-w-[40px] bg-slate-100 rounded-full flex items-center justify-center text-slate-500 mt-1">
                {icon}
            </div>
            <div>
                <p className="text-sm text-slate-500 mb-1">{label}</p>
                <p className="font-semibold text-slate-900 text-base">{title}</p>
                {subtext && <div className="text-sm text-slate-500 mt-1 space-y-0.5">{subtext}</div>}
            </div>
        </div>
    );
}