import { useEffect, useState } from "react";
import { Download, Receipt } from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";
import api from "../api/axiosConfig";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function PaymentReceipt() {
  const { open }   = useSidebar();
  const [receipts, setReceipts] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState("");

  useEffect(() => {
    api.get("student/receipts")
      .then((r) => setReceipts(r.data.data || []))
      .catch((err) => setError(err.response?.data?.message || "Failed to load receipts"))
      .finally(() => setLoading(false));
  }, []);

  const formatDate = (d) =>
    d ? new Date(d).toLocaleDateString("en-IN", {
      day: "2-digit", month: "2-digit", year: "numeric",
    }) : "—";

  /* ── PDF Generator ── */
  const downloadReceipt = (r) => {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const W   = doc.internal.pageSize.getWidth();
  const pad = 15;

  /* ── OUTER BORDER ── */
  doc.setDrawColor(160, 160, 160);
  doc.setLineWidth(0.6);
  doc.rect(pad - 2, 6, W - (pad - 2) * 2, 282);

  /* ══════════════════════════════
     TITLE SECTION
  ══════════════════════════════ */
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(20, 20, 20);
  doc.text("FEE PAYMENT RECEIPT", W / 2, 17, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(110, 110, 110);
  doc.text("Generated Receipt — Does Not Require Stamp", W / 2, 23, { align: "center" });

  /* ── DIVIDER ── */
  doc.setDrawColor(180, 180, 180);
  doc.setLineWidth(0.3);
  doc.line(pad, 27, W - pad, 27);

  /* ══════════════════════════════
     META INFO — 2 COLUMNS
  ══════════════════════════════ */
  const labelX1  = pad;
  const valueX1  = pad + 30;
  const labelX2  = W / 2 + 2;
  const valueX2  = W / 2 + 32;

  const metaLeft = [
    ["Receipt No. :",  r.receiptNumber || `REC-${r.paymentId}`],
    ["Course :",       r.course        || "—"],
    ["Name :",         r.studentName   || "—"],
  ];
  const metaRight = [
    ["Receipt Date :", formatDate(r.paymentDate)],
    ["Semester :",     r.semester      || "—"],
    ["SID No. :",      String(r.studentId || "—")],
  ];

  doc.setFontSize(9.5);
  let metaY = 35;
  const lineH = 8;

  metaLeft.forEach(([label, val], i) => {
    const y = metaY + i * lineH;
    doc.setFont("helvetica", "bold");
    doc.setTextColor(40, 40, 40);
    doc.text(label, labelX1, y);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(60, 60, 60);
    // Truncate long receipt numbers
    const display = String(val).length > 28
      ? String(val).substring(0, 26) + ".."
      : String(val);
    doc.text(display, valueX1, y);
  });

  metaRight.forEach(([label, val], i) => {
    const y = metaY + i * lineH;
    doc.setFont("helvetica", "bold");
    doc.setTextColor(40, 40, 40);
    doc.text(label, labelX2, y);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(60, 60, 60);
    doc.text(String(val), valueX2, y);
  });

  /* ── DIVIDER ── */
  doc.setLineWidth(0.3);
  doc.line(pad, 61, W - pad, 61);

  /* ══════════════════════════════
     FEE TABLE
  ══════════════════════════════ */
  const paidAmt  = r.paidAmount || 0;
  const amtStr   = paidAmt.toFixed(3);

  autoTable(doc, {
    startY: 65,
    head: [["Sr. No.", "Description", "Paid Amount", "Remaining Amount"]],
    body: [
      ["1", "Tuition Fee", amtStr, "0.000"],
    ],
    foot: [["", "Total", amtStr, "0.000"]],
    theme: "grid",
    headStyles: {
      fillColor:  [210, 210, 210],
      textColor:  [20, 20, 20],
      fontStyle:  "bold",
      fontSize:   9,
      halign:     "center",
      cellPadding: 3,
    },
    footStyles: {
      fillColor:  [230, 230, 230],
      textColor:  [20, 20, 20],
      fontStyle:  "bold",
      fontSize:   9,
      cellPadding: 3,
    },
    bodyStyles: {
      fontSize:    9.5,
      textColor:   [40, 40, 40],
      cellPadding: 3.5,
    },
    columnStyles: {
      0: { halign: "center", cellWidth: 20  },
      1: { halign: "left",   cellWidth: 90  },
      2: { halign: "right",  cellWidth: 40  },
      3: { halign: "right",  cellWidth: 40  },
    },
    margin:          { left: pad, right: pad },
    tableLineColor:  [180, 180, 180],
    tableLineWidth:  0.3,
  });

  const afterTable = doc.lastAutoTable.finalY;

  /* ── DIVIDER after table ── */
  doc.setLineWidth(0.3);
  doc.line(pad, afterTable + 4, W - pad, afterTable + 4);

  /* ══════════════════════════════
     PAYMENT MODE ROW
  ══════════════════════════════ */
  const pmY = afterTable + 12;
  doc.setFontSize(9.5);

  doc.setFont("helvetica", "bold");
  doc.setTextColor(30, 30, 30);
  doc.text("Payment Mode :", pad, pmY);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(60, 60, 60);
  doc.text(r.paymentMode || "Online", pad + 34, pmY);

  // ── Use "Rs." instead of ₹ to avoid encoding issues ──
  doc.setFont("helvetica", "bold");
  doc.setTextColor(30, 30, 30);
  doc.text("Total Paid Amount :", W / 2 + 2, pmY);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(60, 60, 60);
  doc.text(`Rs. ${amtStr}`, W - pad, pmY, { align: "right" });

  /* ══════════════════════════════
     AMOUNT IN WORDS
  ══════════════════════════════ */
  const awY = pmY + 9;
  doc.setFont("helvetica", "bold");
  doc.setTextColor(30, 30, 30);
  doc.text("Amount in Words :", pad, awY);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(60, 60, 60);

  const words = r.amountInWords || numberToWords(paidAmt);
  // Wrap long words text
  const wrappedWords = doc.splitTextToSize(words, W - pad - (pad + 34) - 4);
  doc.text(wrappedWords, pad + 34, awY);

  const wordsHeight = wrappedWords.length > 1 ? (wrappedWords.length - 1) * 5 : 0;

  /* ══════════════════════════════
     BANK / CHEQUE / RECEIVED BY
  ══════════════════════════════ */
  const biY = awY + 9 + wordsHeight;
  const biLineH = 8;

  const bankRows = [
    ["Bank Name :",   r.bankName   || "Online"],
    ["Cheque No :",   r.chequeNo   || r.transactionId || "—"],
    ["Received By :", r.receivedBy || ""],
  ];

  bankRows.forEach(([label, val], i) => {
    const y = biY + i * biLineH;
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 30, 30);
    doc.text(label, pad, y);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(60, 60, 60);
    // Truncate long transaction IDs
    const display = String(val).length > 30
      ? String(val).substring(0, 28) + ".."
      : String(val);
    doc.text(display, pad + 34, y);
  });

  /* ══════════════════════════════
     SIGNATURE BOX — right side
     aligned with bank rows
  ══════════════════════════════ */
  const sigW  = 42;
  const sigH  = 24;
  const sigX  = W - pad - sigW;
  const sigY  = biY - 4;

  doc.setDrawColor(140, 140, 140);
  doc.setLineWidth(0.4);
  doc.rect(sigX, sigY, sigW, sigH);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(30, 30, 30);
  doc.text("For Principal", sigX + sigW / 2, sigY + sigH + 6, { align: "center" });

  /* ══════════════════════════════
     FOOTER DISCLAIMER
  ══════════════════════════════ */
  const fnY = biY + bankRows.length * biLineH + 10;

  doc.setDrawColor(180, 180, 180);
  doc.setLineWidth(0.3);
  doc.line(pad, fnY, W - pad, fnY);

  doc.setFont("helvetica", "italic");
  doc.setFontSize(7.5);
  doc.setTextColor(130, 130, 130);
  doc.text(
    "Fees once paid will not be refunded. For Principal This is a Computer Generated Fee Receipt And Does Not Require Stamp.",
    pad,
    fnY + 6,
    { maxWidth: W - pad * 2 }
  );

  /* ── SAVE ── */
  const filename = `Receipt_${r.receiptNumber || r.paymentId}.pdf`;
  doc.save(filename);
};

  /* ── Simple number to words ── */
  const numberToWords = (amount) => {
    const ones = ["","ONE","TWO","THREE","FOUR","FIVE","SIX","SEVEN","EIGHT","NINE",
      "TEN","ELEVEN","TWELVE","THIRTEEN","FOURTEEN","FIFTEEN","SIXTEEN","SEVENTEEN",
      "EIGHTEEN","NINETEEN"];
    const tens = ["","","TWENTY","THIRTY","FORTY","FIFTY","SIXTY","SEVENTY","EIGHTY","NINETY"];

    const convert = (n) => {
      if (n < 20)  return ones[n];
      if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");
      if (n < 1000) return ones[Math.floor(n / 100)] + " HUNDRED" + (n % 100 ? " " + convert(n % 100) : "");
      if (n < 100000) return convert(Math.floor(n / 1000)) + " THOUSAND" + (n % 1000 ? " " + convert(n % 1000) : "");
      if (n < 10000000) return convert(Math.floor(n / 100000)) + " LAKH" + (n % 100000 ? " " + convert(n % 100000) : "");
      return convert(Math.floor(n / 10000000)) + " CRORE" + (n % 10000000 ? " " + convert(n % 10000000) : "");
    };

    const rupees = Math.floor(amount);
    const paise  = Math.round((amount - rupees) * 100);
    let words    = convert(rupees) + " RUPEES";
    if (paise > 0) words += " AND " + convert(paise) + " PAISE";
    return words + " ONLY";
  };

  const formatDate2 = (d) =>
    d ? new Date(d).toLocaleDateString("en-IN", {
      day: "numeric", month: "short", year: "numeric",
    }) : "—";

  return (
    <div className="min-h-screen bg-[#F4F6FB] overflow-x-hidden font-sans">

      {/* ── HEADER ── */}
      <header className={`fixed top-0 right-0 h-16 bg-white border-b border-gray-200
        shadow-sm transition-all duration-300 z-30
        ${open ? "left-64" : "left-20"}`}>
        <div className="h-full px-8 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-gray-900">Payment Receipts</h1>
            <p className="text-xs text-gray-400 hidden sm:block mt-0.5">
              Download your fee payment receipts.
            </p>
          </div>
          {!loading && receipts.length > 0 && (
            <span className="hidden sm:inline-flex items-center gap-2 text-xs font-bold
              bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-full px-4 py-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              {receipts.length} Receipt{receipts.length !== 1 ? "s" : ""}
            </span>
          )}
        </div>
      </header>

      {/* ── MAIN ── */}
      <main className={`transition-all duration-300 pt-16 min-h-screen flex flex-col
        ${open ? "ml-64" : "ml-20"}`}>
        <div className="flex-1 flex flex-col px-8 py-8 gap-6">

          {/* PAGE TITLE */}
          <div>
            <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">
              Payment Receipts
            </h2>
            <p className="text-sm text-gray-500 mt-1">Academic Year 2023–24</p>
          </div>

          {/* ── LOADING ── */}
          {loading ? (
            <div className="bg-white rounded-2xl border border-gray-200 border-t-4
              border-t-gray-200 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b h-12 bg-gray-50 animate-pulse" />
              {[...Array(3)].map((_, i) => (
                <div key={i} className="px-6 py-5 border-b h-16 animate-pulse" />
              ))}
            </div>

          /* ── ERROR ── */
          ) : error ? (
            <div className="bg-white rounded-2xl border border-gray-200 border-t-4
              border-t-rose-500 shadow-sm p-8 text-center">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100
                flex items-center justify-center mx-auto mb-4">
                <span className="text-rose-400 text-xl font-black">!</span>
              </div>
              <p className="font-bold text-gray-700 text-sm">{error}</p>
            </div>

          /* ── EMPTY ── */
          ) : receipts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200 border-t-4
              border-t-indigo-500 shadow-sm p-16 text-center">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100
                flex items-center justify-center mx-auto mb-4">
                <Receipt className="text-indigo-300" size={26} />
              </div>
              <p className="font-bold text-gray-600 text-sm">No payment receipts found</p>
              <p className="text-gray-400 text-xs mt-1">
                Receipts will appear after your fee payments are processed.
              </p>
            </div>

          /* ── TABLE ── */
          ) : (
            <div className="bg-white rounded-2xl border border-gray-200 border-t-4
              border-t-emerald-500 shadow-sm overflow-hidden">

              {/* Card header */}
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <h2 className="font-bold text-sm tracking-wide text-gray-800 uppercase">
                    Payment Receipt List
                  </h2>
                </div>
                <span className="text-xs font-semibold text-gray-400">
                  {receipts.length} record{receipts.length !== 1 ? "s" : ""}
                </span>
              </div>

              {/* Table header */}
              <div className="grid grid-cols-12 gap-4 px-6 py-3 text-[10px] font-bold
                text-gray-400 uppercase tracking-widest border-b border-gray-100 bg-gray-50">
                <div className="col-span-2">Receipt No.</div>
                <div className="col-span-2">Payment Date</div>
                <div className="col-span-2">Semester</div>
                <div className="col-span-2">Course</div>
                <div className="col-span-2">Amount Paid</div>
                <div className="col-span-1">Status</div>
                <div className="col-span-1 text-right">Action</div>
              </div>

              {/* Rows */}
              {receipts.map((r, i) => (
                <div
                  key={r.paymentId}
                  className={`grid grid-cols-12 gap-4 px-6 py-4 items-center
                    hover:bg-gray-50 transition-colors duration-150
                    ${i !== receipts.length - 1 ? "border-b border-gray-100" : ""}`}
                >
                  {/* Receipt No */}
                  <div className="col-span-2">
                    <span className="text-sm font-bold text-gray-900">
                      #{r.receiptNumber || `REC-${r.paymentId}`}
                    </span>
                  </div>

                  {/* Date */}
                  <div className="col-span-2">
                    <p className="text-sm text-gray-700 font-medium">
                      {formatDate2(r.paymentDate)}
                    </p>
                  </div>

                  {/* Semester */}
                  <div className="col-span-2">
                    <p className="text-sm font-semibold text-gray-800">{r.semester || "—"}</p>
                    <p className="text-[10px] text-gray-400 font-medium">Tuition</p>
                  </div>

                  {/* Course */}
                  <div className="col-span-2">
                    <p className="text-sm text-gray-700 font-medium truncate">
                      {r.course || "—"}
                    </p>
                  </div>

                  {/* Amount */}
                  <div className="col-span-2">
                    <p className="text-sm font-extrabold text-gray-900">
                      ₹{r.paidAmount?.toFixed(2) || "0.00"}
                    </p>
                  </div>

                  {/* Status */}
                  <div className="col-span-1">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5
                      rounded-full text-[10px] font-bold border
                      bg-emerald-50 text-emerald-600 border-emerald-200">
                      <span className="w-1 h-1 rounded-full bg-emerald-500" />
                      Paid
                    </span>
                  </div>

                  {/* Download */}
                  <div className="col-span-1 flex justify-end">
                    <button
                      onClick={() => downloadReceipt(r)}
                      className="inline-flex items-center gap-1.5 bg-indigo-600 text-white
                        px-3 py-2 rounded-xl text-xs font-bold shadow-sm
                        hover:bg-indigo-700 active:scale-95 transition-all duration-150"
                    >
                      <Download size={13} /> PDF
                    </button>
                  </div>
                </div>
              ))}

              {/* Footer */}
              <div className="px-6 py-4 border-t border-gray-100 bg-gray-50">
                <p className="text-xs text-gray-400 font-medium">
                  {receipts.length} receipt{receipts.length !== 1 ? "s" : ""} found.
                  For discrepancies, contact the finance department.
                </p>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}