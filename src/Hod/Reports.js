import { useState, useMemo, useEffect } from "react";
import { Search, Filter, RefreshCw, GraduationCap, Layers } from "lucide-react";
import api from "../api/axiosConfig";

export default function FeeReport() {
  const [feeData, setFeeData] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // ── FILTER STATES ──────────────────────────────────────────────────
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [deptFilter, setDeptFilter] = useState("All");
  const [courseFilter, setCourseFilter] = useState("All");
  const [semFilter, setSemFilter] = useState("All");

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const response = await api.get("/reports/fees");
        if (response.data.status === "SUCCESS") setFeeData(response.data.data);
      } catch (err) { console.error("Error:", err); }
      finally { setLoading(false); }
    };
    fetchReports();
  }, []);

  // ── FILTER LOGIC ───────────────────────────────────────────────────
  const filteredData = useMemo(() => {
    return feeData.filter((item) => {
      const searchStr = `${item.name} ${item.roll}`.toLowerCase();
      return (
        searchStr.includes(searchTerm.toLowerCase()) &&
        (statusFilter === "All" || item.status === statusFilter) &&
        (deptFilter === "All" || item.dept === deptFilter) &&
        (courseFilter === "All" || item.course === courseFilter) &&
        (semFilter === "All" || item.semester === semFilter)
      );
    });
  }, [feeData, searchTerm, statusFilter, deptFilter, courseFilter, semFilter]);

  // Unique options for dropdowns
  const getOptions = (key) => ["All", ...new Set(feeData.map(item => item[key]).filter(Boolean))];

  if (loading) return <div className="p-20 text-center animate-pulse text-violet-600">Loading Report...</div>;

  return (
    <div className="space-y-6">
      {/* 🔍 ADVANCED FILTER PANEL */}
      <div className="bg-white p-5 rounded-xl border shadow-sm grid grid-cols-1 md:grid-cols-5 gap-4">
        <FilterInput label="Search" value={searchTerm} onChange={setSearchTerm} placeholder="Roll or Name..." isSearch />
        <FilterSelect label="Status" value={statusFilter} onChange={setStatusFilter} options={["All", "Paid", "Unpaid"]} />
        <FilterSelect label="Department" value={deptFilter} onChange={setDeptFilter} options={getOptions("dept")} />
        <FilterSelect label="Course" value={courseFilter} onChange={setCourseFilter} options={getOptions("course")} />
        <FilterSelect label="Semester" value={semFilter} onChange={setSemFilter} options={getOptions("semester")} />
      </div>

      {/* 📊 DATA TABLE */}
      <div className="bg-white rounded-xl border overflow-hidden shadow-sm">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 border-b text-[11px] uppercase font-bold text-gray-500">
            <tr>
              <th className="px-6 py-4">Student</th>
              <th className="px-6 py-4">Department</th>
              <th className="px-6 py-4">Class Detail</th>
              <th className="px-6 py-4">Amount</th>
              <th className="px-6 py-4 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredData.map((row, i) => (
              <tr key={i} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="font-bold text-gray-900">{row.name}</div>
                  <div className="text-[10px] font-mono text-gray-500">{row.roll}</div>
                </td>
                <td className="px-6 py-4 text-gray-600 font-medium">{row.dept}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <GraduationCap size={14} className="text-violet-500" />
                    <span className="text-gray-700 font-semibold">{row.course}</span>
                  </div>
                  <div className="text-[10px] text-gray-400 mt-0.5 uppercase tracking-wide">
                    {row.semester} • Section {row.section}
                  </div>
                </td>
                <td className="px-6 py-4 font-bold text-gray-800">₹{row.amount}</td>
                <td className="px-6 py-4 text-center">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border ${
                    row.status === "Paid" ? "bg-green-50 text-green-700 border-green-200" : "bg-red-50 text-red-700 border-red-200"
                  }`}>
                    {row.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="p-4 bg-gray-50 border-t text-[10px] text-gray-400 font-bold uppercase text-right">
          Total Records: {filteredData.length}
        </div>
      </div>
    </div>
  );
}

// ── REUSABLE UI COMPONENTS ──────────────────────────────────────────

function FilterSelect({ label, value, onChange, options }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[10px] font-bold text-gray-400 uppercase">{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="p-2 border rounded-lg text-sm bg-gray-50 focus:ring-2 focus:ring-violet-200 outline-none">
        {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
      </select>
    </div>
  );
}

function FilterInput({ label, value, onChange, placeholder, isSearch }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[10px] font-bold text-gray-400 uppercase">{label}</label>
      <div className="relative">
        {isSearch && <Search className="absolute left-2.5 top-2.5 text-gray-400" size={14} />}
        <input type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="w-full pl-8 pr-3 py-2 border rounded-lg text-sm bg-gray-50 focus:ring-2 focus:ring-violet-200 outline-none" />
      </div>
    </div>
  );
}