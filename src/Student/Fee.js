import { useEffect, useState } from "react";
import { CreditCard, CheckCircle, AlertCircle, Info } from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";
import api from "../api/axiosConfig";

/* ── Load Razorpay script dynamically ── */
function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (document.getElementById("razorpay-script")) { resolve(true); return; }
    const script = document.createElement("script");
    script.id      = "razorpay-script";
    script.src     = "https://checkout.razorpay.com/v1/checkout.js";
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
  const [toast,   setToast]   = useState(null);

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
  const feeAmt    = data?.feeAmount     ?? 0;
  const totalPaid = data?.totalPaid     ?? 0;
  const pending   = data?.pendingAmount ?? feeAmt;

  /* ── Razorpay handler ── */
  const handlePayFees = async () => {
    setPaying(true);
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        showToast("error", "Failed to load payment gateway. Check your connection.");
        setPaying(false);
        return;
      }

      const { data: orderRes } = await api.post("student/payment/create-order");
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

      const options = {
        key:         keyId,
        amount:      Math.round(amount * 100),
        currency:    currency || "INR",
        name:        "Campus EduApp",
        description: "Fee Payment",
        order_id:    orderId,
        prefill:     { name: studentName || "", email: data?.email || "" },
        theme:       { color: "#4f46e5" },

        handler: async (response) => {
          try {
            const { data: verifyRes } = await api.post("student/payment/verify", {
              razorpay_order_id:   response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature:  response.razorpay_signature,
              feeId:               String(feeId),
            });
            if (verifyRes.status === "SUCCESS") {
              showToast("success", `Payment successful! Receipt: ${verifyRes.data?.receiptNo}`);
              fetchFees();
            } else {
              showToast("error", "Payment verification failed: " + verifyRes.message);
            }
          } catch (err) {
            showToast("error", "Verification error: " + (err.response?.data?.message || err.message));
          } finally {
            setPaying(false);
          }
        },
        modal: { ondismiss: () => setPaying(false) },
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
    <div className="min-h-screen bg-[#F4F6FB] overflow-x-hidden font-sans">

      {/* ── TOAST ── */}
      {toast && (
        <div className={`fixed top-5 right-5 z-50 px-5 py-3 rounded-2xl shadow-lg
          text-sm font-semibold transition-all
          ${toast.type === "success"
            ? "bg-emerald-600 text-white"
            : "bg-rose-600 text-white"}`}>
          {toast.msg}
        </div>
      )}

      {/* ── HEADER ── */}
      <header className={`fixed top-0 right-0 h-16 bg-white border-b border-gray-200
        shadow-sm transition-all duration-300 z-30
        ${open ? "left-64" : "left-20"}`}>
        <div className="h-full px-8 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-gray-900">Fees</h1>
            <p className="text-xs text-gray-400 hidden sm:block mt-0.5">
              Fee summary and payment details.
            </p>
          </div>
          {!loading && data && (
            <span className={`hidden sm:inline-flex items-center gap-2 text-xs font-bold
              rounded-full px-4 py-1.5 border
              ${isPaid
                ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                : "bg-rose-50 text-rose-500 border-rose-200"}`}>
              <span className={`w-1.5 h-1.5 rounded-full animate-pulse
                ${isPaid ? "bg-emerald-500" : "bg-rose-500"}`} />
              {isPaid ? "Fees Paid" : "Payment Pending"}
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
              Fee Management
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Academic Year 2023–24
              {data?.semester ? ` · Semester ${data.semester}` : ""}
            </p>
          </div>

          {/* ── LOADING ── */}
          {loading ? (
            <div className="flex flex-col gap-5">
              <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl border border-gray-200
                    border-t-4 border-t-gray-200 p-6 h-32 animate-pulse shadow-sm" />
                ))}
              </div>
              <div className="bg-white rounded-2xl border border-gray-200 border-t-4
                border-t-gray-200 p-6 h-48 animate-pulse shadow-sm" />
            </div>

          /* ── ERROR ── */
          ) : error ? (
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6
              text-rose-600 text-sm font-medium">
              {error}
            </div>

          ) : (
            <>
              {/* ── SUMMARY CARDS ── */}
              <div className={`grid gap-5 grid-cols-1 sm:grid-cols-2
                ${open ? "xl:grid-cols-4" : "lg:grid-cols-4"}`}>

                {/* Total */}
                <SummaryCard
                  icon={<CreditCard size={20} />}
                  iconBg="bg-indigo-100 text-indigo-600"
                  accentColor="indigo"
                  label="Total Fee Amount"
                  value={`₹${feeAmt.toFixed(2)}`}
                />

                {/* Paid */}
                <SummaryCard
                  icon={<CheckCircle size={20} />}
                  iconBg="bg-emerald-100 text-emerald-600"
                  accentColor="emerald"
                  label="Paid Amount"
                  value={`₹${totalPaid.toFixed(2)}`}
                />

                {/* Pending */}
                <SummaryCard
                  icon={<AlertCircle size={20} />}
                  iconBg="bg-rose-100 text-rose-500"
                  accentColor="rose"
                  label="Pending Amount"
                  value={`₹${pending.toFixed(2)}`}
                  valueColor={!isPaid ? "text-rose-500" : "text-gray-900"}
                />

                {/* Status */}
                <div className={`bg-white rounded-2xl border border-gray-200 border-t-4
                  shadow-sm p-6 flex flex-col gap-3
                  ${isPaid ? "border-t-emerald-500" : "border-t-orange-400"}`}>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    Fee Status
                  </p>
                  <div className="flex-1 flex flex-col justify-center gap-2">
                    <span className={`inline-flex items-center gap-2 self-start px-4 py-1.5
                      rounded-full text-xs font-bold tracking-wide border
                      ${isPaid
                        ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                        : "bg-rose-50 text-rose-500 border-rose-200"}`}>
                      <span className={`w-1.5 h-1.5 rounded-full animate-pulse
                        ${isPaid ? "bg-emerald-500" : "bg-rose-500"}`} />
                      {data?.feeStatus || "PENDING"}
                    </span>
                    <p className="text-xs text-gray-400">
                      {isPaid ? "All dues cleared" : "Payment pending clearance"}
                    </p>
                  </div>
                </div>
              </div>

              {/* ── FEE DETAILS CARD ── */}
              <div className="bg-white rounded-2xl border border-gray-200 border-t-4
                border-t-violet-500 shadow-sm overflow-hidden">

                {/* Card header */}
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-2 h-2 rounded-full bg-violet-500" />
                    <h2 className="font-bold text-sm tracking-wide text-gray-800 uppercase">
                      Fee Details
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-2 text-xs font-semibold
                    bg-gray-100 text-gray-600 border border-gray-200 px-3 py-1.5 rounded-full">
                    📅 {data?.course} · Sem {data?.semester ?? "—"}
                  </span>
                </div>

                {/* Detail grid */}
                <div className="px-6 py-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                  <DetailItem label="Course"            value={data?.course || "N/A"}                          />
                  <DetailItem label="Semester"          value={`Semester ${data?.semester || "—"}`}            />
                  <DetailItem label="Transaction Type"  value={data?.transactionType || "Not yet paid"}        />
                </div>

                {/* Footer */}
                <div className="px-6 py-5 border-t border-gray-100 bg-gray-50
                  flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <span className="w-7 h-7 rounded-lg bg-indigo-100 flex items-center
                      justify-center shrink-0 mt-0.5">
                      <Info size={14} className="text-indigo-600" />
                    </span>
                    <p className="text-sm text-gray-500 leading-relaxed">
                      {isPaid
                        ? "Your fee has been paid. Thank you!"
                        : "Please clear your pending dues before the due date to avoid any late fee penalties."}
                    </p>
                  </div>

                  {!isPaid && (
                    <button
                      onClick={handlePayFees}
                      disabled={paying}
                      className="inline-flex items-center gap-2 bg-indigo-600 text-white
                        px-6 py-3 rounded-xl font-semibold text-sm shadow-sm
                        hover:bg-indigo-700 active:scale-95 transition-all duration-150
                        shrink-0 disabled:opacity-60 disabled:cursor-not-allowed
                        disabled:active:scale-100"
                    >
                      {paying ? (
                        <>
                          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                            <circle className="opacity-25" cx="12" cy="12" r="10"
                              stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor"
                              d="M4 12a8 8 0 018-8v8z" />
                          </svg>
                          Processing…
                        </>
                      ) : (
                        <>Pay Fees <span className="text-indigo-300">→</span></>
                      )}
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

/* ── COMPONENTS ── */

const accentBorderMap = {
  indigo:  "border-t-indigo-500",
  emerald: "border-t-emerald-500",
  rose:    "border-t-rose-500",
  violet:  "border-t-violet-500",
};

function SummaryCard({
  icon, iconBg, accentColor = "indigo",
  label, value, valueColor = "text-gray-900",
}) {
  return (
    <div className={`bg-white rounded-2xl border border-gray-200 border-t-4
      ${accentBorderMap[accentColor]} shadow-sm p-6 flex flex-col gap-3`}>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
        {icon}
      </div>
      <div>
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">
          {label}
        </p>
        <p className={`text-3xl font-extrabold leading-none ${valueColor}`}>
          {value}
        </p>
      </div>
    </div>
  );
}

function DetailItem({ label, value, danger }) {
  return (
    <div className="flex flex-col gap-1">
      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
        {label}
      </p>
      <p className={`font-semibold text-sm ${danger ? "text-rose-500" : "text-gray-800"}`}>
        {value}
      </p>
    </div>
  );
}