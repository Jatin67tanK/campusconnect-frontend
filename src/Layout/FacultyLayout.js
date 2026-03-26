import { Outlet } from "react-router-dom";
import Facultysidebar from "../Sidebar/Facultysidebar";

export default function FacultyLayout() {
  return (
    <div className="flex-1 min-w-0">
      {/* Sidebar */}
      <Facultysidebar />

      {/* Each page handles its own ml-64/ml-20 + pt-16 offset */}
      <Outlet />
    </div>
  );
}