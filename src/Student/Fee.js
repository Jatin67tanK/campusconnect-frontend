import { useEffect, useState } from "react";
import { CreditCard, CheckCircle, AlertCircle, Info } from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";
import api from "../api/axiosConfig";

// Load Razorpay script dynamically
function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (document.getElementById("razorpay-script")) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.id  = "razorpay-script";
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload  = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function StudentFees() {
  const { open } = useSidebar();
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");
  const [paying,  setPaying]  = useState(false);
  const [toast,   setToast]   = useState(null); // { type: "success"|"error", msg }

  const showToast = (type, msg) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchFees = () => {
    setLoading(true);
    api.get("student/fees")
      .then((r) => setData(r.data.data))
      .catch((err) => setError(err.response?.data?.message || "Failed to load fee details"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchFees(); }, []);

  const isPaid    = data?.feeStatus === "PAID";
  const feeAmt    = data?.feeAmount    ?? 0;
  const totalPaid = data?.totalPaid    ?? 0;
  const pending   = data?.pendingAmount ?? feeAmt;

  // ── Razorpay payment handler ─────────────────────────────────────────
  const handlePayFees = async () => {
    setPaying(true);
    try {
      // 1. Load Razorpay checkout script
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        showToast("error", "Failed to load payment gateway. Check your connection.");
        setPaying(false);
        return;
      }

      // 2. Create order from backend
      const { data: orderRes } = await api.post("student/payment/create-order");

      // ✅ Correct check — ResponseDTO uses status: "SUCCESS" not success: true
      if (orderRes.status !== "SUCCESS") {
        showToast("error", orderRes.message || "Could not initiate payment.");
        setPaying(false);
        return;
      }

      const { orderId, amount, currency, keyId, feeId, studentName } = orderRes.data;

      if (!orderId || !keyId) {
        showToast("error", "Missing order details. Please try again.");
        setPaying(false);
        return;
      }

      // 3. Open Razorpay checkout
      const options = {
        key:         keyId,
        amount:      Math.round(amount * 100), // convert to paise
        currency:    currency || "INR",
        name:        "Campus EduApp",
        description: "Fee Payment",
        order_id:    orderId,
        prefill: {
          name:  studentName || "",
          email: data?.email || "",
        },
        theme: { color: "#2563EB" },

        handler: async (response) => {
          // 4. Verify payment on backend
          try {
            const { data: verifyRes } = await api.post("student/payment/verify", {
              razorpay_order_id:   response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature:  response.razorpay_signature,
              feeId:               String(feeId),
            });

            // ✅ Correct check — same ResponseDTO shape
            if (verifyRes.status === "SUCCESS") {
              showToast("success", `Payment successful! Receipt: ${verifyRes.data?.receiptNo}`);
              fetchFees(); // refresh fee card
            } else {
              showToast("error", "Payment verification failed: " + verifyRes.message);
            }
          } catch (err) {
            showToast("error", "Verification error: " + (err.response?.data?.message || err.message));
          } finally {
            setPaying(false);
          }
        },

        modal: {
          ondismiss: () => {
            setPaying(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", (response) => {
        showToast("error", "Payment failed: " + response.error.description);
        setPaying(false);
      });
      rzp.open();

    } catch (err) {
      showToast("error", "Something went wrong: " + err.message);
      setPaying(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">

      {/* TOAST */}
      {toast && (
        <div className={`fixed top-5 right-5 z-50 px-5 py-3 rounded-xl shadow-lg text-sm font-medium transition-all
          ${toast.type === "success" ? "bg-green-600 text-white" : "bg-red-600 text-white"}`}>
          {toast.msg}
        </div>
      )}

      {/* HEADER */}
      <header className={`fixed top-0 right-0 h-16 bg-white border-b transition-all duration-300 z-30 ${open ? "left-64" : "left-20"}`}>
        <div className="h-full px-8 flex items-center">
          <h1 className="text-xl font-bold text-gray-900">Fees</h1>
        </div>
      </header>

      <main className={`pt-24 px-6 pb-14 transition-all duration-300 ${open ? "ml-64" : "ml-20"}`}>
        <div className="w-full max-w-[1200px]">

          {loading ? (
            <div className="space-y-4">
              <div className="bg-white border rounded-2xl p-6 h-48 animate-pulse" />
              <div className="bg-white border rounded-2xl p-6 h-36 animate-pulse" />
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-red-600 text-sm">{error}</div>
          ) : (
            <>
              {/* FEE SUMMARY */}
              <div className="bg-white border rounded-2xl p-6 mb-8">
                <h2 className="font-semibold text-gray-900 mb-6">Fee Summary</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  <SummaryCard
                    icon={<CreditCard size={18} />}
                    label="Total Fee Amount"
                    value={`₹${feeAmt.toFixed(2)}`}
                    iconBg="bg-blue-100 text-blue-600"
                  />
                  <SummaryCard
                    icon={<CheckCircle size={18} />}
                    label="Paid Amount"
                    value={`₹${totalPaid.toFixed(2)}`}
                    iconBg="bg-green-100 text-green-600"
                  />
                  <SummaryCard
                    icon={<AlertCircle size={18} />}
                    label="Pending Amount"
                    value={`₹${pending.toFixed(2)}`}
                    iconBg="bg-orange-100 text-orange-600"
                    highlight={!isPaid}
                  />
                  <div className="bg-gray-50 rounded-xl p-5">
                    <p className="text-sm text-gray-500 mb-2">Fee Status</p>
                    <span className={`inline-block px-4 py-1.5 rounded-full text-sm font-semibold
                      ${isPaid ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
                      {data?.feeStatus || "PENDING"}
                    </span>
                  </div>
                </div>
              </div>

              {/* FEE DETAILS */}
              <div className="bg-white border rounded-2xl">
                <div className="px-6 py-4 border-b flex items-center justify-between">
                  <h2 className="font-semibold text-gray-900">Fee Details</h2>
                  <span className="text-sm bg-gray-100 px-3 py-1 rounded-lg text-gray-600">
                    {data?.course} · Sem {data?.semester}
                  </span>
                </div>

                <div className="px-6 py-6 grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
                  <DetailItem label="Course"           value={data?.course || "N/A"} />
                  <DetailItem label="Semester"         value={`Semester ${data?.semester || "—"}`} />
                  <DetailItem label="Transaction Type" value={data?.transactionType || "Not yet paid"} />
                </div>

                <div className="px-6 py-5 border-t flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex items-start gap-3 text-sm text-gray-500">
                    <Info size={18} className="text-blue-600 mt-0.5 flex-shrink-0" />
                    <p>
                      {isPaid
                        ? "Your fee has been paid. Thank you!"
                        : "Please clear your pending dues to avoid any late penalties."}
                    </p>
                  </div>
                  {!isPaid && (
                    <button
                      onClick={handlePayFees}
                      disabled={paying}
                      className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl font-medium shadow hover:bg-blue-700 transition whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {paying ? (
                        <>
                          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                          </svg>
                          Processing...
                        </>
                      ) : "Pay Fees →"}
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

function SummaryCard({ icon, label, value, iconBg, highlight }) {
  return (
    <div className="bg-gray-50 rounded-xl p-5">
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 ${iconBg}`}>{icon}</div>
      <p className="text-sm text-gray-500 mb-1">{label}</p>
      <p className={`text-xl font-bold ${highlight ? "text-orange-600" : "text-gray-900"}`}>{value}</p>
    </div>
  );
}

function DetailItem({ label, value, danger }) {
  return (
    <div>
      <p className="text-xs uppercase text-gray-400 mb-1">{label}</p>
      <p className={`font-semibold ${danger ? "text-red-600" : "text-gray-900"}`}>{value}</p>
    </div>
  );
}