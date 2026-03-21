import { Outlet } from "react-router-dom";
import { useSidebar } from "../Context/SidebarContext";
import StudentSidebar from "../Sidebar/Studentsidebar";

export default function StudentLayout() {
  const { open } = useSidebar();

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar - Fixed Positioned internally */}
      <StudentSidebar />

      {/* Main Content Area */}
      <div
        className={`
          flex-1 transition-all duration-300 ease-in-out
          /* No margin on mobile, dynamic margin on desktop */
          ml-0 ${open ? "lg:ml-64" : "lg:ml-20"}
        `}
      >
        {/* Fixed Header Height offset with pt-16 */}
        {/* <main className="pt-20 pb-10 px-4 sm:px-6 lg:px-8 min-h-screen"> */}
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        {/* </main> */}
      </div>
    </div>
  );
}