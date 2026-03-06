import {
  MdPerson,
  MdEmail,
  MdPhone,
  MdLocationOn,
  MdSchool,
  MdCalendarMonth,
} from "react-icons/md";
import { useSidebar } from "../Context/SidebarContext";

/* ================= STUDENT PROFILE ================= */

export default function StudentProfile() {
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
          <h1 className="text-xl font-bold text-gray-900">Profile</h1>

          <div className="hidden md:flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-800">
                Alex Johnson
              </p>
              <p className="text-xs text-gray-500">
                B.Tech - Sem 6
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
        className={`pt-24 px-6 pb-12 transition-all duration-300
        ${open ? "ml-64" : "ml-20"}`}
      >
        <div className="w-full max-w-[1100px]">
          {/* ================= TOP CARD ================= */}
          <div className="bg-white border rounded-2xl p-6 mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="flex items-center gap-6">
              <img
                src="https://i.pravatar.cc/140?img=12"
                alt="Profile"
                className="w-24 h-24 rounded-full object-cover"
              />

              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Alex Johnson
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Roll: CS-2021-042 | BTech Computer Science | Semester 6
                </p>

                <span className="inline-flex items-center gap-2 mt-3 px-4 py-1.5 rounded-full
                  bg-blue-50 text-blue-600 text-sm font-semibold">
                  ● Active Student
                </span>
              </div>
            </div>
          </div>

          {/* ================= PERSONAL INFO ================= */}
          <Section title="Personal Information">
            <InfoGrid>
              <InfoItem label="Full Name" value="Alex Johnson" />
              <InfoItem
                label="Email Address"
                value="alex.j@campus.edu"
                icon={MdEmail}
              />
              <InfoItem
                label="Phone Number"
                value="+1 (555) 123-4567"
                icon={MdPhone}
              />
              <InfoItem
                label="Address"
                value="123 Campus Dr, Tech City, CA 90210"
                icon={MdLocationOn}
              />
            </InfoGrid>
          </Section>

          {/* ================= ACADEMIC DETAILS ================= */}
          <Section title="Academic Details">
            <InfoGrid>
              <InfoItem
                label="Course"
                value="Bachelor of Technology"
                icon={MdSchool}
              />
              <InfoItem
                label="Department"
                value="Computer Science & Engineering"
              />
              <InfoItem
                label="Current Semester"
                value="Semester 6"
              />
              <InfoItem
                label="Class / Section"
                value="CS-A"
              />
              <InfoItem
                label="Academic Year"
                value="2023 - 2024"
                icon={MdCalendarMonth}
              />
            </InfoGrid>
          </Section>
        </div>
      </main>
    </div>
  );
}

/* ================= REUSABLE UI ================= */

function Section({ title, children }) {
  return (
    <div className="bg-white border rounded-2xl mb-8">
      <div className="px-6 py-4 border-b">
        <h3 className="font-semibold text-gray-900">
          {title}
        </h3>
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

function InfoGrid({ children }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
      {children}
    </div>
  );
}

function InfoItem({ label, value, icon: Icon }) {
  return (
    <div>
      <p className="text-xs uppercase text-gray-400 mb-1">
        {label}
      </p>
      <p className="font-medium text-gray-800 flex items-center gap-2">
        {Icon && <Icon size={16} />}
        {value}
      </p>
    </div>
  );
}