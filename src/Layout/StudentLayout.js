import { Outlet } from "react-router-dom";
import { useSidebar } from "../Context/SidebarContext";
import StudentSidebar from "../Sidebar/Studentsidebar";

export default function StudentLayout() {
  const { open } = useSidebar();

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <StudentSidebar />

      {/* Main Content Area */}
      <div
        className={`
          flex-1 transition-all duration-300
          ${open ? "ml-64" : "ml-20"}
        `}
      >
        {/* Page Content */}
        <main className="pt-16 p-6 min-h-screen">
          <Outlet />
        </main>
      </div>
    </div>
  );
}