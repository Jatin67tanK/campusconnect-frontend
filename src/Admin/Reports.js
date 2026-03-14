import React, { useMemo, useState, useEffect } from "react";
import { Search } from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";
import api from "../api/axiosConfig";

function StatusBadge({ status }) {
  const styles = {
    Paid: "bg-green-100 text-green-700",
    Unpaid: "bg-red-100 text-red-700",
    Entered: "bg-green-100 text-green-700",
    "Not Entered": "bg-red-100 text-red-700",
  };
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${styles[status] || "bg-gray-100 text-gray-600"}`}>
      {status}
    </span>
  );
}

export default function ReportsManagement() {
  const { open } = useSidebar();
  const [activeTab, setActiveTab] = useState("fee");
  const [query, setQuery] = useState("");
  const [feeReports, setFeeReports] = useState([]);
  const [resultReports, setResultReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const [feeRes, resultRes] = await Promise.all([
        api.get("admin/reports/fees"),
        api.get("admin/reports/results"),
      ]);
      setFeeReports(feeRes.data.data || []);
      setResultReports(resultRes.data.data || []);
    } catch (err) {
      console.error("Failed to fetch reports", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredFeeReports = useMemo(() => {
    const q = query.toLowerCase();
    return feeReports.filter(
      (r) =>
        String(r.rollNo).toLowerCase().includes(q) ||
        r.name?.toLowerCase().includes(q)
    );
  }, [query, feeReports]);

  const filteredResultReports = useMemo(() => {
    const q = query.toLowerCase();
    return resultReports.filter(
      (r) =>
        String(r.rollNo).toLowerCase().includes(q) ||
        r.name?.toLowerCase().includes(q)
    );
  }, [query, resultReports]);

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">
      {/* HEADER */}
      <header className={`fixed top-0 right-0 h-16 z-40 bg-white border-b transition-all duration-300 ${open ? "left-64" : "left-20"}`}>
        <div className="h-full px-6 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-gray-900">Reports</h1>
            <p className="text-sm text-gray-500">View System-Level Summaries</p>
          </div>
          <div className="relative w-80 hidden lg:block">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by roll number or student name"
              className="w-full h-10 pl-10 pr-4 rounded-lg border border-gray-200 text-sm"
            />
          </div>
        </div>
      </header>

      {/* MAIN */}
      <main className="pt-10 px-8 pb-8">
        {/* TABS */}
        <div className="flex gap-6 border-b mb-6">
          {[["fee", "Fee Report"], ["result", "Result Report"]].map(([tab, label]) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 text-sm font-semibold ${
                activeTab === tab ? "border-b-2 border-blue-600 text-blue-600" : "text-gray-500"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-xl border overflow-hidden">
          {loading ? (
            <p className="text-center py-10 text-gray-400">Loading...</p>
          ) : activeTab === "fee" ? (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs">
                <tr>
                  <th className="px-6 py-4 text-left">ROLL NUMBER</th>
                  <th className="px-6 py-4 text-left">STUDENT NAME</th>
                  <th className="px-6 py-4 text-left">COURSE</th>
                  <th className="px-6 py-4 text-left">FEE AMOUNT</th>
                  <th className="px-6 py-4 text-left">TRANSACTION</th>
                  <th className="px-6 py-4 text-left">STATUS</th>
                </tr>
              </thead>
              <tbody>
                {filteredFeeReports.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-10 text-gray-400">No records found</td></tr>
                ) : filteredFeeReports.map((r, i) => (
                  <tr key={i} className="border-t">
                    <td className="px-6 py-4 font-medium">{r.rollNo}</td>
                    <td className="px-6 py-4">{r.name}</td>
                    <td className="px-6 py-4">{r.course} Sem {r.semester}</td>
                    <td className="px-6 py-4">₹{r.amount?.toFixed(2)}</td>
                    <td className="px-6 py-4">{r.transactionType || "—"}</td>
                    <td className="px-6 py-4"><StatusBadge status={r.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs">
                <tr>
                  <th className="px-6 py-4 text-left">ROLL NUMBER</th>
                  <th className="px-6 py-4 text-left">STUDENT NAME</th>
                  <th className="px-6 py-4 text-left">SEMESTER</th>
                  <th className="px-6 py-4 text-left">RESULT STATUS</th>
                </tr>
              </thead>
              <tbody>
                {filteredResultReports.length === 0 ? (
                  <tr><td colSpan={4} className="text-center py-10 text-gray-400">No records found</td></tr>
                ) : filteredResultReports.map((r, i) => (
                  <tr key={i} className="border-t">
                    <td className="px-6 py-4 font-medium">{r.rollNo}</td>
                    <td className="px-6 py-4">{r.name}</td>
                    <td className="px-6 py-4">{r.semester}</td>
                    <td className="px-6 py-4"><StatusBadge status={r.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}