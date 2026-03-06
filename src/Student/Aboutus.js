import { useSidebar } from "../Context/SidebarContext";
import { Info, Target, Users } from "lucide-react";

/* ================= ABOUT CAMPUSCONNECT ================= */

export default function AboutCampusConnect() {
  const { open } = useSidebar();

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">
      {/* ================= HEADER ================= */}
      <header
        className={`fixed top-0 right-0 h-16 bg-white border-b
        transition-all duration-300 z-30
        ${open ? "left-64" : "left-20"}`}
      >
        <div className="h-full px-8 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">
            About CampusConnect
          </h1>

          <div className="hidden md:flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-800">
                Alex Johnson
              </p>
              <p className="text-xs text-gray-500">
                BCA • Sem VI
              </p>
            </div>

            <img
              src="https://i.pravatar.cc/40?img=12"
              alt="Student"
              className="w-9 h-9 rounded-full object-cover"
            />
          </div>
        </div>
      </header>

      {/* ================= MAIN ================= */}
      <main
        className={`pt-24 px-6 pb-20 transition-all duration-300
        ${open ? "ml-64" : "ml-20"}`}
      >
        <div className="max-w-5xl mx-auto">
          <div className="bg-white border rounded-xl shadow-sm p-8">
            {/* DESCRIPTION */}
            <p className="text-gray-600 leading-relaxed text-sm">
              CampusConnect is a centralized college management system designed
              to simplify and digitize academic and administrative processes
              within an educational institution. The platform provides a single
              digital interface for students, faculty members, and
              administrators to manage daily college activities efficiently
              and transparently.
            </p>

            {/* OBJECTIVES + USERS */}
            <div className="grid md:grid-cols-2 gap-10 mt-10">
              {/* OBJECTIVES */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Target size={18} className="text-blue-600" />
                  <h3 className="font-semibold text-gray-900">
                    Objectives
                  </h3>
                </div>

                <ul className="space-y-3 text-sm text-gray-600 list-disc list-inside">
                  <li>
                    Provide students with easy access to academic
                    information
                  </li>
                  <li>
                    Support faculty in managing teaching-related tasks
                  </li>
                  <li>
                    Enable administrators to centrally control and
                    monitor institutional operations
                  </li>
                </ul>
              </div>

              {/* USERS */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Users size={18} className="text-blue-600" />
                  <h3 className="font-semibold text-gray-900">
                    Users of the System
                  </h3>
                </div>

                <ul className="space-y-3 text-sm text-gray-600 list-disc list-inside">
                  <li>Students</li>
                  <li>Faculty Members</li>
                  <li>Administrators</li>
                  <li>HOD / Principal</li>
                </ul>
              </div>
            </div>

            {/* PROJECT INFO */}
            <div className="bg-gray-50 border rounded-xl p-6 mt-12">
              <div className="flex items-center gap-2 mb-6">
                <Info size={18} className="text-blue-600" />
                <h3 className="font-semibold text-gray-900">
                  Project Information
                </h3>
              </div>

              <div className="grid md:grid-cols-3 gap-6 text-sm">
                <InfoBlock
                  label="Project Name"
                  value="CampusConnect"
                />
                <InfoBlock
                  label="Project Type"
                  value="College Management System"
                />
                <InfoBlock
                  label="Developed As"
                  value="Final Year BCA Major Project"
                />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

/* ================= INFO BLOCK ================= */

function InfoBlock({ label, value }) {
  return (
    <div>
      <p className="text-xs text-gray-400 uppercase mb-1">
        {label}
      </p>
      <p className="font-semibold text-gray-800">
        {value}
      </p>
    </div>
  );
}