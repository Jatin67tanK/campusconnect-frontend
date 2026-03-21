import { useEffect, useState } from "react";
import { Download, Receipt } from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";
import api from "../api/axiosConfig";

export default function PaymentReceipt() {
  const { open } = useSidebar();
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
    d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">

      {/* HEADER */}
      <header className={`fixed top-0 right-0 h-16 bg-white border-b transition-all duration-300 z-30 ${open ? "left-64" : "left-20"}`}>
        <div className="h-full px-8 flex items-center">
          <h1 className="text-xl font-bold text-gray-900">Payment Receipts</h1>
        </div>
      </header>

      <main className={`pt-24 px-6 pb-16 transition-all duration-300 ${open ? "ml-64" : "ml-20"}`}>
        <div className="max-w-6xl">

          {loading ? (
            <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b h-12 bg-gray-50 animate-pulse" />
              {[...Array(3)].map((_, i) => (
                <div key={i} className="px-6 py-5 border-b h-16 animate-pulse" />
              ))}
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-red-600 text-sm">{error}</div>
          ) : receipts.length === 0 ? (
            <div className="bg-white border rounded-xl p-16 text-center text-gray-400">
              <Receipt size={40} className="mx-auto mb-3 opacity-30" />
              <p className="text-lg font-medium">No payment receipts found</p>
              <p className="text-sm mt-1">Receipts will appear after your fee payments are processed</p>
            </div>
          ) : (
            <>
              <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b">
                  <h2 className="text-sm font-semibold text-gray-800 uppercase tracking-wide">
                    Payment Receipt List
                  </h2>
                </div>

                {/* TABLE HEADER */}
                <div className="grid grid-cols-6 gap-4 px-6 py-4 text-xs font-semibold text-gray-400 uppercase border-b bg-gray-50">
                  <div>Receipt No.</div>
                  <div>Payment Date</div>
                  <div>Semester</div>
                  <div>Amount Paid</div>
                  <div>Status</div>
                  <div className="text-right">Action</div>
                </div>

                {/* TABLE ROWS */}
                {receipts.map((r) => (
                  <div key={r.paymentId} className="grid grid-cols-6 gap-4 px-6 py-4 items-center border-b last:border-none">
                    <div className="text-sm font-medium text-gray-900">
                      {r.receiptNumber || `#REC-${r.paymentId}`}
                    </div>
                    <div className="text-sm text-gray-600">{formatDate(r.paymentDate)}</div>
                    <div className="text-sm text-gray-600">
                      <p className="font-medium text-gray-800">{r.semester}</p>
                      <p className="text-xs text-gray-400">Tuition</p>
                    </div>
                    <div className="text-sm font-semibold text-gray-900">
                      ₹{r.paidAmount?.toFixed(2) || "0.00"}
                    </div>
                    <div>
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                        <span className="w-1.5 h-1.5 bg-green-600 rounded-full" />
                        Paid
                      </span>
                    </div>
                    <div className="flex justify-end">
                      <button className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-xs font-medium hover:bg-blue-700 transition">
                        <Download size={14} /> Receipt
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <p className="text-xs text-gray-400 mt-4">
                {receipts.length} receipt{receipts.length !== 1 ? "s" : ""} found.
                For discrepancies, contact the finance department.
              </p>
            </>
          )}
        </div>
      </main>
    </div>
  );
}