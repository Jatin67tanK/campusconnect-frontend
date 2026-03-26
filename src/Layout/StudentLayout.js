import { Outlet } from "react-router-dom";
import { useSidebar } from "../Context/SidebarContext";
import StudentSidebar from "../Sidebar/Studentsidebar";

export default function StudentLayout() {
  const { open } = useSidebar();

  return (
      <div className="flex-1 min-w-0">
          {/* Sidebar */}
                <StudentSidebar />

    
          {/* Each page handles its own ml-64/ml-20 + pt-16 offset */}
          <Outlet />
        </div>
  );
}