// // InvoiceGenerator.jsx
// import React, { useState, useRef } from "react";
// import { jsPDF } from "jspdf";
// import html2canvas from "html2canvas";

// export default function InvoiceGenerator() {
//   const [doctorName, setDoctorName] = useState("");
//   const [clinicName, setClinicName] = useState("");
//   const [billNumber, setBillNumber] = useState("");
//   const [notes, setNotes] = useState("");
//   const [rows, setRows] = useState([
//     { date: new Date().toISOString().slice(0, 10), patient: "", desc: "Crown", qty: 1, rate: 1200, due: 0 },
//   ]);
//   const invoiceRef = useRef(null);

//   const rowAmount = (r) => Number(r.qty || 0) * Number(r.rate || 0);
//   const subTotal = rows.reduce((s, r) => s + rowAmount(r), 0);
//   const totalDue = rows.reduce((s, r) => s + Number(r.due || 0), 0);

//   const addRow = () =>
//     setRows([
//       ...rows,
//       { date: new Date().toISOString().slice(0, 10), patient: "", desc: "", qty: 1, rate: 0, due: 0 },
//     ]);

//   const removeRow = (idx) => setRows(rows.filter((_, i) => i !== idx));

//   const updateRow = (idx, field, value) => {
//     const newRows = rows.map((r, i) => (i === idx ? { ...r, [field]: value } : r));
//     setRows(newRows);
//   };

//   async function generatePDF() {
//     const element = invoiceRef.current;
//     if (!element) return;

//     const canvas = await html2canvas(element, { scale: 2, useCORS: true });
//     const imgData = canvas.toDataURL("image/png");

//     const pdf = new jsPDF("p", "mm", "a4");
//     const pdfWidth = pdf.internal.pageSize.getWidth();
//     const pdfHeight = pdf.internal.pageSize.getHeight();
//     const margin = 10;
//     const usableWidth = pdfWidth - margin * 2;

//     const imgWidthPx = canvas.width;
//     const imgHeightPx = canvas.height;
//     const pxToMm = usableWidth / imgWidthPx;
//     const imgHeightMm = imgHeightPx * pxToMm;

//     if (imgHeightMm <= pdfHeight - margin * 2) {
//       pdf.addImage(imgData, "PNG", margin, margin, usableWidth, imgHeightMm);
//       pdf.save(`Vishwakarma_Bill_${clinicName || "Clinic"}_${new Date().toISOString().slice(0, 10)}.pdf`);
//       return;
//     }

//     // multi-page support
//     let remainingHeightPx = imgHeightPx;
//     const pageHeightPx = Math.floor((pdfHeight - margin * 2) / pxToMm);
//     let position = margin;
//     let pageCanvas = document.createElement("canvas");
//     let pageCtx = pageCanvas.getContext("2d");

//     while (remainingHeightPx > 0) {
//       const sliceHeightPx = Math.min(remainingHeightPx, pageHeightPx);
//       pageCanvas.width = imgWidthPx;
//       pageCanvas.height = sliceHeightPx;
//       pageCtx.clearRect(0, 0, pageCanvas.width, pageCanvas.height);
//       pageCtx.drawImage(
//         canvas,
//         0,
//         imgHeightPx - remainingHeightPx,
//         imgWidthPx,
//         sliceHeightPx,
//         0,
//         0,
//         imgWidthPx,
//         sliceHeightPx
//       );

//       const pageData = pageCanvas.toDataURL("image/png");
//       const pageHeightMm = sliceHeightPx * pxToMm;
//       if (pdf.getNumberOfPages() > 0) pdf.addPage();
//       pdf.addImage(pageData, "PNG", margin, position === margin ? margin : 0, usableWidth, pageHeightMm);
//       remainingHeightPx -= sliceHeightPx;
//       position = 0;
//     }

//     pdf.save(`Vishwakarma_Bill_${clinicName || "Clinic"}_${new Date().toISOString().slice(0, 10)}.pdf`);
//   }

//   return (
//     <div style={{ padding: 20, fontFamily: "Arial, sans-serif" }}>
//       <h2>Vishwakarma Dental Laboratory — Bill Generator</h2>

//       {/* Doctor Info */}
//       <div style={{ display: "flex", gap: 12, marginTop: 12, marginBottom: 12 }}>
//         <div style={{ flex: 1 }}>
//           <label>Dentist / Doctor Name</label>
//           <input
//             value={doctorName}
//             onChange={(e) => setDoctorName(e.target.value)}
//             placeholder="e.g. Dr. Sharma"
//             style={inputStyle}
//           />
//         </div>
//         <div style={{ flex: 1 }}>
//           <label>Clinic Name</label>
//           <input
//             value={clinicName}
//             onChange={(e) => setClinicName(e.target.value)}
//             placeholder="e.g. Bright Smile Clinic"
//             style={inputStyle}
//           />
//         </div>
//         <div style={{ width: 180 }}>
//           <label>Bill Number</label>
//           <input
//             value={billNumber}
//             onChange={(e) => setBillNumber(e.target.value)}
//             placeholder="e.g. BIL-023"
//             style={inputStyle}
//           />
//         </div>
//       </div>

//       <label>Notes (optional)</label>
//       <input
//         value={notes}
//         onChange={(e) => setNotes(e.target.value)}
//         placeholder="Any comments or details"
//         style={{ ...inputStyle, width: "100%", marginBottom: 14 }}
//       />

//       {/* Work Table */}
//       <strong>Works</strong>
//       <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 8 }}>
//         <thead>
//           <tr style={{ background: "#eee" }}>
//             <th style={thStyle}>#</th>
//             <th style={thStyle}>Date</th>
//             <th style={thStyle}>Patient</th>
//             <th style={thStyle}>Description</th>
//             <th style={thStyle}>Qty</th>
//             <th style={thStyle}>Rate (₹)</th>
//             <th style={thStyle}>Amount (₹)</th>
//             <th style={thStyle}>Due (₹)</th>
//             <th style={thStyle}></th>
//           </tr>
//         </thead>
//         <tbody>
//           {rows.map((r, idx) => (
//             <tr key={idx}>
//               <td style={tdStyle}>{idx + 1}</td>
//               <td style={tdStyle}>
//                 <input
//                   type="date"
//                   value={r.date}
//                   onChange={(e) => updateRow(idx, "date", e.target.value)}
//                   style={{ padding: 6 }}
//                 />
//               </td>
//               <td style={tdStyle}>
//                 <input
//                   value={r.patient}
//                   onChange={(e) => updateRow(idx, "patient", e.target.value)}
//                   style={{ width: "100%", padding: 6 }}
//                   placeholder="Patient name"
//                 />
//               </td>
//               <td style={tdStyle}>
//                 <input
//                   value={r.desc}
//                   onChange={(e) => updateRow(idx, "desc", e.target.value)}
//                   style={{ width: "100%", padding: 6 }}
//                   placeholder="e.g., Crown - UR6"
//                 />
//               </td>
//               <td style={tdStyle}>
//                 <input
//                   type="number"
//                   value={r.qty}
//                   min="0"
//                   onChange={(e) => updateRow(idx, "qty", Number(e.target.value))}
//                   style={{ width: "70px", padding: 6 }}
//                 />
//               </td>
//               <td style={tdStyle}>
//                 <input
//                   type="number"
//                   value={r.rate}
//                   min="0"
//                   onChange={(e) => updateRow(idx, "rate", Number(e.target.value))}
//                   style={{ width: "90px", padding: 6 }}
//                 />
//               </td>
//               <td style={{ ...tdStyle, textAlign: "right" }}>{rowAmount(r).toFixed(2)}</td>
//               <td style={tdStyle}>
//                 <input
//                   type="number"
//                   value={r.due}
//                   min="0"
//                   onChange={(e) => updateRow(idx, "due", Number(e.target.value))}
//                   style={{ width: "90px", padding: 6 }}
//                 />
//               </td>
//               <td style={{ textAlign: "center", border: "1px solid #ddd" }}>
//                 <button onClick={() => removeRow(idx)}>✕</button>
//               </td>
//             </tr>
//           ))}
//         </tbody>
//       </table>

//       <div style={{ marginTop: 8 }}>
//         <button onClick={addRow} style={{ padding: "8px 12px" }}>+ Add Work</button>
//       </div>

//       {/* Totals */}
//       <div style={{ marginTop: 18, textAlign: "right" }}>
//         <div><strong>Subtotal:</strong> ₹{subTotal.toFixed(2)}</div>
//         <div><strong>Total Due:</strong> ₹{totalDue.toFixed(2)}</div>
//         <div style={{ fontWeight: "bold", fontSize: 16, marginTop: 4 }}>
//           Grand Total: ₹{(subTotal + totalDue).toFixed(2)}
//         </div>
//       </div>

//       {/* Buttons */}
//       <div style={{ marginTop: 18 }}>
//         <button onClick={generatePDF} style={{ padding: "10px 14px", fontWeight: "bold", marginRight: 10 }}>
//           Generate PDF
//         </button>
//         <button
//           onClick={() => {
//             setDoctorName("");
//             setClinicName("");
//             setBillNumber("");
//             setNotes("");
//             setRows([{ date: new Date().toISOString().slice(0, 10), patient: "", desc: "", qty: 1, rate: 0, due: 0 }]);
//           }}
//           style={{ padding: "10px 14px" }}
//         >
//           Reset
//         </button>
//       </div>

//       {/* Printable Invoice (for PDF capture) */}
//       <div
//         ref={invoiceRef}
//         style={{
//           width: "794px",
//           background: "#fff",
//           padding: 20,
//           marginTop: 30,
//           boxSizing: "border-box",
//         }}
//       >
//         <div style={{ textAlign: "center" }}>
//           <h1 style={{ margin: 0 }}>Vishwakarma Dental Laboratory</h1>
//           <div>Address line • Phone: 9876543210</div>
//         </div>

//         <div style={{ marginTop: 10, display: "flex", justifyContent: "space-between" }}>
//           <div>
//             <div><strong>Doctor:</strong> {doctorName || "—"}</div>
//             <div><strong>Clinic:</strong> {clinicName || "—"}</div>
//           </div>
//           <div style={{ textAlign: "right" }}>
//             <div><strong>Bill No:</strong> {billNumber || "—"}</div>
//             <div><strong>Date:</strong> {new Date().toLocaleDateString()}</div>
//           </div>
//         </div>

//         {/* Work Table in PDF */}
//         <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 10 }}>
//           <thead>
//             <tr>
//               <th style={pdfThStyle}>#</th>
//               <th style={pdfThStyle}>Date</th>
//               <th style={pdfThStyle}>Patient</th>
//               <th style={pdfThStyle}>Description</th>
//               <th style={pdfThStyle}>Qty</th>
//               <th style={pdfThStyle}>Rate</th>
//               <th style={pdfThStyle}>Amount</th>
//               <th style={pdfThStyle}>Due</th>
//             </tr>
//           </thead>
//           <tbody>
//             {rows.map((r, i) => (
//               <tr key={i}>
//                 <td style={pdfTdStyle}>{i + 1}</td>
//                 <td style={pdfTdStyle}>{r.date}</td>
//                 <td style={pdfTdStyle}>{r.patient}</td>
//                 <td style={pdfTdStyle}>{r.desc}</td>
//                 <td style={pdfTdStyle}>{r.qty}</td>
//                 <td style={pdfTdStyle}>{r.rate}</td>
//                 <td style={{ ...pdfTdStyle, textAlign: "right" }}>{rowAmount(r).toFixed(2)}</td>
//                 <td style={{ ...pdfTdStyle, textAlign: "right" }}>{r.due.toFixed(2)}</td>
//               </tr>
//             ))}
//           </tbody>
//         </table>

//         {/* Totals */}
//         <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 10 }}>
//           <div style={{ width: 250 }}>
//             <div style={summaryRow}>Subtotal: ₹{subTotal.toFixed(2)}</div>
//             <div style={summaryRow}>Total Due: ₹{totalDue.toFixed(2)}</div>
//             <div style={{ ...summaryRow, borderTop: "1px solid #000", marginTop: 6, fontWeight: "bold" }}>
//               Grand Total: ₹{(subTotal + totalDue).toFixed(2)}
//             </div>
//           </div>
//         </div>

//         <div style={{ marginTop: 20, display: "flex", justifyContent: "space-between" }}>
//           <div style={{ width: "60%" }}>
//             <strong>Notes:</strong>
//             <div>{notes || "—"}</div>
//           </div>
//           <div style={{ textAlign: "center" }}>
//             <div>For Vishwakarma Dental Laboratory</div>
//             <div style={{ height: 50 }}></div>
//             <div>Authorised Signature</div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// // Styles
// const inputStyle = { width: "100%", padding: 8, marginTop: 4 };
// const thStyle = { border: "1px solid #ddd", padding: 6, textAlign: "left" };
// const tdStyle = { border: "1px solid #ddd", padding: 6 };
// const pdfThStyle = { borderBottom: "1px solid #000", padding: 6, textAlign: "left" };
// const pdfTdStyle = { borderBottom: "1px solid #eee", padding: 6 };
// const summaryRow = { display: "flex", justifyContent: "space-between", padding: "4px 0" };



import React, { useState, useRef } from "react";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";

export default function InvoiceGenerator() {
  const [doctorName, setDoctorName] = useState("");
  const [clinicName, setClinicName] = useState("");
  const [billNumber, setBillNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [previousDue, setPreviousDue] = useState(0);
  const [rows, setRows] = useState([
    { date: new Date().toISOString().slice(0, 10), patient: "", desc: "Crown", qty: 1, rate: 1200, due: 0 },
  ]);
  const invoiceRef = useRef(null);

  const rowAmount = (r) => Number(r.qty || 0) * Number(r.rate || 0);
  const subTotal = rows.reduce((s, r) => s + rowAmount(r), 0);
  const totalDue = rows.reduce((s, r) => s + Number(r.due || 0), 0);

  const grandTotal = subTotal + totalDue + Number(previousDue || 0);

  const addRow = () =>
    setRows([...rows, { date: new Date().toISOString().slice(0, 10), patient: "", desc: "", qty: 1, rate: 0, due: 0 }]);

  const removeRow = (idx) => setRows(rows.filter((_, i) => i !== idx));

  const updateRow = (idx, field, value) => {
    const newRows = rows.map((r, i) => (i === idx ? { ...r, [field]: value } : r));
    setRows(newRows);
  };

  async function generatePDF() {
    const element = invoiceRef.current;
    const canvas = await html2canvas(element, { scale: 2, useCORS: true });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const margin = 10;
    const usableWidth = pdfWidth - margin * 2;

    const imgWidthPx = canvas.width;
    const imgHeightPx = canvas.height;
    const pxToMm = usableWidth / imgWidthPx;
    const imgHeightMm = imgHeightPx * pxToMm;

    if (imgHeightMm <= pdfHeight - margin * 2) {
      pdf.addImage(imgData, "PNG", margin, margin, usableWidth, imgHeightMm);
    } else {
      // multi-page
      let remainingHeightPx = imgHeightPx;
      const pageHeightPx = Math.floor((pdfHeight - margin * 2) / pxToMm);
      let pageCanvas = document.createElement("canvas");
      let pageCtx = pageCanvas.getContext("2d");

      while (remainingHeightPx > 0) {
        const sliceHeightPx = Math.min(remainingHeightPx, pageHeightPx);
        pageCanvas.width = imgWidthPx;
        pageCanvas.height = sliceHeightPx;
        pageCtx.clearRect(0, 0, pageCanvas.width, pageCanvas.height);
        pageCtx.drawImage(
          canvas,
          0,
          imgHeightPx - remainingHeightPx,
          imgWidthPx,
          sliceHeightPx,
          0,
          0,
          imgWidthPx,
          sliceHeightPx
        );
        const pageData = pageCanvas.toDataURL("image/png");
        const pageHeightMm = sliceHeightPx * pxToMm;
        if (pdf.getNumberOfPages() > 0) pdf.addPage();
        pdf.addImage(pageData, "PNG", margin, margin, usableWidth, pageHeightMm);
        remainingHeightPx -= sliceHeightPx;
      }
    }
    pdf.save(`Vishwakarma_Bill_${clinicName || "Clinic"}_${new Date().toISOString().slice(0, 10)}.pdf`);
  }

  return (
    <div style={{ padding: 20, fontFamily: "Arial, sans-serif" }}>
      <h2>Vishwakarma Dental Laboratory — Bill Generator</h2>

      {/* Doctor Info */}
      <div style={{ display: "flex", gap: 12, marginTop: 12, marginBottom: 12 }}>
        <div style={{ flex: 1 }}>
          <label>Dentist / Doctor Name</label>
          <input
            value={doctorName}
            onChange={(e) => setDoctorName(e.target.value)}
            placeholder="e.g. Dr. Sharma"
            style={inputStyle}
          />
        </div>
        <div style={{ flex: 1 }}>
          <label>Clinic Name</label>
          <input
            value={clinicName}
            onChange={(e) => setClinicName(e.target.value)}
            placeholder="e.g. Bright Smile Clinic"
            style={inputStyle}
          />
        </div>
        <div style={{ width: 160 }}>
          <label>Bill Number</label>
          <input
            value={billNumber}
            onChange={(e) => setBillNumber(e.target.value)}
            placeholder="e.g. BIL-023"
            style={inputStyle}
          />
        </div>
        <div style={{ width: 160 }}>
          <label>Previous Due (₹)</label>
          <input
            type="number"
            value={previousDue}
            onChange={(e) => setPreviousDue(e.target.value)}
            style={inputStyle}
          />
        </div>
      </div>

      {/* Works Table */}
      <strong>Works</strong>
      <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 8 }}>
        <thead>
          <tr style={{ background: "#eee" }}>
            <th style={thStyle}>#</th>
            <th style={thStyle}>Date</th>
            <th style={thStyle}>Patient</th>
            <th style={thStyle}>Description</th>
            <th style={thStyle}>Qty</th>
            <th style={thStyle}>Rate (₹)</th>
            <th style={thStyle}>Amount (₹)</th>
            <th style={thStyle}>Due (₹)</th>
            <th style={thStyle}></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, idx) => (
            <tr key={idx}>
              <td style={tdStyle}>{idx + 1}</td>
              <td style={tdStyle}>
                <input type="date" value={r.date} onChange={(e) => updateRow(idx, "date", e.target.value)} style={inputSmall} />
              </td>
              <td style={tdStyle}>
                <input
                  value={r.patient}
                  onChange={(e) => updateRow(idx, "patient", e.target.value)}
                  placeholder="Patient name"
                  style={inputSmall}
                />
              </td>
              <td style={tdStyle}>
                <input
                  value={r.desc}
                  onChange={(e) => updateRow(idx, "desc", e.target.value)}
                  placeholder="Work description"
                  style={inputSmall}
                />
              </td>
              <td style={tdStyle}>
                <input
                  type="number"
                  value={r.qty}
                  onChange={(e) => updateRow(idx, "qty", e.target.value)}
                  style={inputSmall}
                />
              </td>
              <td style={tdStyle}>
                <input
                  type="number"
                  value={r.rate}
                  onChange={(e) => updateRow(idx, "rate", e.target.value)}
                  style={inputSmall}
                />
              </td>
              <td style={{ ...tdStyle, textAlign: "right" }}>{rowAmount(r).toFixed(2)}</td>
              <td style={tdStyle}>
                <input
                  type="number"
                  value={r.due}
                  onChange={(e) => updateRow(idx, "due", e.target.value)}
                  style={inputSmall}
                />
              </td>
              <td style={{ textAlign: "center", border: "1px solid #ddd" }}>
                <button onClick={() => removeRow(idx)}>✕</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <button onClick={addRow} style={{ marginTop: 8 }}>+ Add Work</button>

      {/* Totals */}
      <div style={{ marginTop: 20, textAlign: "right" }}>
        <div><strong>Subtotal:</strong> ₹{subTotal.toFixed(2)}</div>
        <div><strong>Total Due:</strong> ₹{totalDue.toFixed(2)}</div>
        <div><strong>Previous Due:</strong> ₹{Number(previousDue).toFixed(2)}</div>
        <div style={{ fontWeight: "bold", fontSize: 16, marginTop: 4 }}>
          Grand Total: ₹{grandTotal.toFixed(2)}
        </div>
      </div>

      <button onClick={generatePDF} style={{ marginTop: 20, padding: "10px 14px", fontWeight: "bold" }}>
        Generate PDF
      </button>

      {/* PDF Content */}
      <div
        ref={invoiceRef}
        style={{ width: "794px", background: "#fff", padding: 20, marginTop: 30 }}
      >
        <div style={{ textAlign: "center" }}>
          <h1 style={{ margin: 0 }}>Vishwakarma Dental Laboratory</h1>
          <div>Address line • Phone: 9876543210</div>
        </div>

        <div style={{ marginTop: 10, display: "flex", justifyContent: "space-between" }}>
          <div>
            <div><strong>Doctor:</strong> {doctorName || "—"}</div>
            <div><strong>Clinic:</strong> {clinicName || "—"}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div><strong>Bill No:</strong> {billNumber || "—"}</div>
            <div><strong>Date:</strong> {new Date().toLocaleDateString()}</div>
            <div><strong>Previous Due:</strong> ₹{Number(previousDue).toFixed(2)}</div>
          </div>
        </div>

        <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 10 }}>
          <thead>
            <tr>
              <th style={pdfThStyle}>#</th>
              <th style={pdfThStyle}>Date</th>
              <th style={pdfThStyle}>Patient</th>
              <th style={pdfThStyle}>Description</th>
              <th style={pdfThStyle}>Qty</th>
              <th style={pdfThStyle}>Rate</th>
              <th style={pdfThStyle}>Amount</th>
              <th style={pdfThStyle}>Due</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <td style={pdfTdStyle}>{i + 1}</td>
                <td style={pdfTdStyle}>{r.date}</td>
                <td style={pdfTdStyle}>{r.patient}</td>
                <td style={pdfTdStyle}>{r.desc}</td>
                <td style={pdfTdStyle}>{r.qty}</td>
                <td style={pdfTdStyle}>{r.rate}</td>
                <td style={{ ...pdfTdStyle, textAlign: "right" }}>{rowAmount(r).toFixed(2)}</td>
                <td style={{ ...pdfTdStyle, textAlign: "right" }}>{Number(r.due).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 10 }}>
          <div style={{ width: 250 }}>
            <div style={summaryRow}>Subtotal: ₹{subTotal.toFixed(2)}</div>
            <div style={summaryRow}>Total Due: ₹{totalDue.toFixed(2)}</div>
            <div style={{ ...summaryRow, borderTop: "1px solid #000", marginTop: 6, fontWeight: "bold" }}>
              Grand Total: ₹{(subTotal + totalDue).toFixed(2)}
            </div>
          </div>
        </div>

        <div style={{ marginTop: 20, display: "flex", justifyContent: "space-between" }}>
          <div style={{ width: "60%" }}>
            <strong>Notes:</strong>
            <div>{notes || "—"}</div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div>For Vishwakarma Dental Laboratory</div>
            <div style={{ height: 50 }}></div>
            <div>Authorised Signature</div>
          </div>
        </div>
      </div>
    </div>
  
  );
}

// Styles
const inputStyle = { width: "100%", padding: 8, marginTop: 4 };
const inputSmall = { width: "100%", padding: 6 };
const thStyle = { border: "1px solid #ddd", padding: 6 };
const tdStyle = { border: "1px solid #ddd", padding: 6 };
const pdfThStyle = { borderBottom: "1px solid #000", padding: 6, textAlign: "left" };
const pdfTdStyle = { borderBottom: "1px solid #eee", padding: 6 };
const summaryRow = { display: "flex", justifyContent: "space-between", padding: "4px 0" };
