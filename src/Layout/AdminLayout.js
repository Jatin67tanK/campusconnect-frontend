import { Outlet } from "react-router-dom";
import { useSidebar } from "../Context/SidebarContext";
import AdminSidebar from "../Sidebar/Adminsidebar";

export default function AdminLayout() {
  const { open } = useSidebar();

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <AdminSidebar />

      {/* ml-64 when sidebar open, ml-20 when collapsed — matches sidebar widths */}
      <div className={`flex-1 pt-16  transition-all duration-300 ${open ? "ml-64" : "ml-20"}`}>
        <main className="min-h-screen">
          <Outlet />
        </main>
      </div>
    </div>
  );
}