import { useState } from "react";
import AdminMarksOverview from "./AdminMarksOverview";
import AdminMarkSetup from "./AdminMarkSetup";
import AdminMarksDetail from "./AdminMarksDetail";

/*
  Usage in your router:
    <AdminInternalMarks />

  Or register each page separately:
    /admin/internalmarks          → AdminMarksOverview
    /admin/internalmarks/setup    → AdminMarkSetup
    /admin/internalmarks/detail   → AdminMarksDetail (pass submission prop)
*/
export default function AdminInternalMarks() {
  const [page, setPage] = useState("overview"); // "overview" | "setup" | "detail"
  const [selectedSub, setSelectedSub] = useState(null);

  const navigate = (target, data) => {
    if (target === "detail") setSelectedSub(data);
    setPage(target);
  };

  if (page === "setup")  return <AdminMarkSetup onNavigate={navigate} />;
  if (page === "detail") return <AdminMarksDetail submission={selectedSub} onNavigate={navigate} />;
  return <AdminMarksOverview onNavigate={navigate} />;
}

export { AdminMarksOverview, AdminMarkSetup, AdminMarksDetail };