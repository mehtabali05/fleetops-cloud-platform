// // import { Check } from "lucide-react";
// // import { cn } from "@/lib/utils";
// // import { Separator } from "@/components/ui/separator";

// // interface ChecklistItemProps {
// //   label: string;
// //   isCompleted: boolean;
// // }

// // const ChecklistItem = ({ label, isCompleted }: ChecklistItemProps) => (
// //   <div className="flex items-center justify-between p-5 bg-[#F8FAFC] rounded-2xl transition-all hover:bg-slate-100/50">
// //     <span className={cn( 
// //       "text-sm font-medium",
// //       isCompleted ? "text-slate-500" : "text-slate-700"
// //     )}>
// //       {label}
// //     </span>
    
// //     <div className={cn(
// //       "size-6 rounded-full flex items-center justify-center transition-colors",
// //       isCompleted ? "bg-[#2563EB]" : "bg-slate-300"
// //     )}>
// //       <Check className="size-4 text-white stroke-[3px]" />
// //     </div>
// //   </div>
// // );

// // export const ServiceChecklist = () => {
// //   const tasks = [
// //     { label: "Initial Inspectation", isCompleted: true },
// //     { label: "Cleaning", isCompleted: true },
// //     { label: "Repair", isCompleted: false },
// //     { label: "Water System Check", isCompleted: false },
// //   ];

// //   return (
// //     <div className="bg-white rounded-xl mt-4  w-full">
// //       <h3 className="text-xl font-bold text-[#1E3A5F] px-6 pt-4 mb-6">
// //         Service Checklist Progress
// //       </h3>

// //       <Separator />
      
// //       <div className="space-y-3 px-6 py-4">
// //         {tasks.map((task, index) => (
// //           <ChecklistItem 
// //             key={index} 
// //             label={task.label} 
// //             isCompleted={task.isCompleted} 
// //           />
// //         ))}
// //       </div>
// //     </div>
// //   );
// // };

// // export default ServiceChecklist;


// import { Separator } from "@/components/ui/separator";

// export const ServiceChecklist = () => {
//   return (
//     <div className="bg-white rounded-xl mt-4 w-full">
//       <h3 className="text-xl font-bold text-[#1E3A5F] px-6 pt-4 mb-6">
//         Service Checklist Progress
//       </h3>

//       <Separator />

//       <div className="px-6 py-6">
//         <p className="text-sm text-slate-500 font-medium">
//           Checklist module is not connected yet. We will implement it next with
//           dedicated checklist table, API, and technician actions.
//         </p>
//       </div>
//     </div>
//   );
// };

// export default ServiceChecklist;