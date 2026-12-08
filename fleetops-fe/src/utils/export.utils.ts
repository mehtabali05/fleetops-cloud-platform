// import jsPDF from "jspdf";
// import autoTable from "jspdf-autotable";

// export const exportToCSV = (data: any[], filename: string) => {
//   if (!data.length) return;
//   const headers = Object.keys(data[0]);
//   const csvData = data.map((row) =>
//     headers.map((fieldName) => JSON.stringify(row[fieldName], (_key, value) => value ?? "")).join(",")
//   );

//   const csvContent = [headers.join(","), ...csvData].join("\n");
//   const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
//   const url = URL.createObjectURL(blob);
//   const link = document.createElement("a");
//   link.setAttribute("href", url);
//   link.setAttribute("download", `${filename}_${new Date().toISOString().slice(0, 10)}.csv`);
//   document.body.appendChild(link);
//   link.click();
//   document.body.removeChild(link);
// };

// export const exportToPDF = (branches: any[]) => {
//   const doc = new jsPDF();

//   doc.setFontSize(18);
//   doc.text("Branch Management Report", 14, 20);
//   doc.setFontSize(12);
//   doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);

//   // Branch data for the table
//   const branchTable = branches.map((b: any) => [
//     b.name,
//     b.code,
//     `${b.streetAddress || ""}, ${b.city || ""}, ${b.state || ""} ${b.zipCode || ""}`,
//     b.status,
//     b.phoneNumber || "N/A",
//     b.emailAddress || "N/A",
//     `$${parseFloat(b.revenue || "0").toLocaleString()}`,
//     b.totalRentals || 0,
//   ]);

//   autoTable(doc, {
//     startY: 40,
//     head: [
//       ["Branch Name", "Code", "Address", "Status", "Phone", "Email", "Revenue", "Total Rentals"]
//     ],
//     body: branchTable,
//   });

//   doc.save(`branch_management_report_${new Date().toISOString().split("T")[0]}.pdf`);
// };

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

// Export to CSV function
export const exportToCSV = (data: any[], filename: string) => {
  if (!data.length) return;
  const headers = Object.keys(data[0]);
  const csvData = data.map((row) =>
    headers.map((fieldName) => JSON.stringify(row[fieldName], (_key, value) => value ?? "")).join(",")
  );

  const csvContent = [headers.join(","), ...csvData].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `${filename}_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// Export to PDF function
export const exportToPDF = (data: any[], reportTitle: string, columnHeaders: string[], columnKeys: string[], fileName: string) => {
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text(reportTitle, 14, 20);
  doc.setFontSize(12);
  doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);

  const tableData = data.map((item: any) => columnKeys.map((key: string) => item[key] || "N/A"));

  autoTable(doc, {
    startY: 40,
    head: [columnHeaders],
    body: tableData,
  });

  doc.save(`${fileName}_${new Date().toISOString().split("T")[0]}.pdf`);
};