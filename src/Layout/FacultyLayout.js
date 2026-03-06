import { Outlet } from "react-router-dom";
import Facultysidebar from "../Sidebar/Facultysidebar";

export default function FacultyLayout() {

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <Facultysidebar />
        {/* <Facultysidebar /> */}
      {/* Main Content Area */}
      <div
        className={`
          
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