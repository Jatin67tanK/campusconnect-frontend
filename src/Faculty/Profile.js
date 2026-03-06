import {
  MdPerson,
  MdEmail,
  MdPhone,
  MdLocationOn,
  MdSchool,
  MdCalendarMonth,
  MdMenuBook,
  MdWork,
} from "react-icons/md";

import { useSidebar } from "../Context/SidebarContext";

export default function Profile() {
  const { open } = useSidebar();

  return (
    <div className="min-h-screen bg-[#f4f6f8]">

      {/* ================= FIXED HEADER ================= */}
      <header
        className={`fixed top-0 right-0 h-16 bg-white border-b z-40
        transition-all duration-300
        ${open ? "left-64" : "left-20"}`}
      >
        <div className="h-full px-8 flex items-center justify-between">

          <h1 className="text-lg font-semibold text-gray-900">
            My Profile
          </h1>

          <div className="flex items-center gap-3">
            <Badge>Dr. Anya Sharma</Badge>
            <Badge>Computer Science Dept</Badge>

            <img
              src="https://i.pravatar.cc/40"
              className="w-9 h-9 rounded-full"
              alt=""
            />
          </div>
        </div>
      </header>

      {/* ================= MAIN ================= */}
      <main
        className={`pt-24 transition-all duration-300
        ${open ? "ml-64" : "ml-20"}`}
      >
        {/* ⭐ SAAS WIDTH CONTROL ⭐ */}
        <div className="max-w-screen-2xl mx-auto px-8 pb-10 space-y-6">

          {/* ================= TOP PROFILE CARD ================= */}
          <div className="bg-white rounded-2xl border px-10 py-8 flex items-center justify-between">

            <div className="flex items-center gap-8">
              <img
                src="https://i.pravatar.cc/160"
                className="w-24 h-24 rounded-full"
                alt=""
              />

              <div>
                <h2 className="text-2xl font-semibold text-gray-900">
                  Dr. Anya Sharma
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Faculty ID: FLCT98734
                </p>

                <div className="flex gap-8 mt-4 text-sm text-gray-600">
                  <Meta icon={MdMenuBook} label="Department" value="Computer Science" />
                  <Meta icon={MdWork} label="Designation" value="Associate Professor" />
                </div>
              </div>
            </div>

            <span className="px-4 py-1.5 rounded-full bg-green-100 text-green-600 text-sm font-semibold">
              Active Faculty
            </span>
          </div>

          {/* ================= GRID CONTENT ================= */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

            <Card title="Personal Information" icon={MdPerson}>
              <InfoGrid>
                <InfoItem label="Full Name" value="Dr. Anya Sharma" />
                <InfoItem label="Email Address" value="anya.sharma@university.edu" icon={MdEmail} />
                <InfoItem label="Phone Number" value="+1 (555) 123-467" icon={MdPhone} />
                <InfoItem label="Address" value="123 University Ave, Anytown, CA 99210" icon={MdLocationOn} />
              </InfoGrid>
            </Card>

            <Card title="Academic Details" icon={MdSchool}>
              <InfoGrid>
                <InfoItem label="Department" value="Computer Science" />
                <InfoItem label="Joining Year" value="2018" icon={MdCalendarMonth} />
                <InfoItem label="Designation" value="Associate Professor" />
                <InfoItem label="Employment Type" value="Full-Time" />

                <div className="md:col-span-2">
                  <Label>Subjects Assigned</Label>

                  <div className="flex gap-2 flex-wrap mt-2">
                    {[
                      "Data Structures",
                      "Algorithms",
                      "Database Systems",
                      "Web Development",
                    ].map((sub) => (
                      <span
                        key={sub}
                        className="px-3 py-1 rounded-md bg-gray-100 text-sm text-gray-700"
                      >
                        {sub}
                      </span>
                    ))}
                  </div>
                </div>
              </InfoGrid>
            </Card>

          </div>
        </div>
      </main>
    </div>
  );
}

/* ================= COMPONENTS ================= */

function Card({ title, icon: Icon, children }) {
  return (
    <div className="bg-white rounded-2xl border">

      <div className="flex items-center gap-3 px-6 py-4 border-b">
        <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center text-gray-600">
          <Icon size={18} />
        </div>

        <h3 className="text-sm font-semibold text-gray-900">
          {title}
        </h3>
      </div>

      <div className="p-6">{children}</div>
    </div>
  );
}

function InfoGrid({ children }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-12">
      {children}
    </div>
  );
}

function InfoItem({ label, value, icon: Icon }) {
  return (
    <div>
      <Label>{label}</Label>

      <p className="flex items-center gap-2 text-sm font-medium text-gray-800">
        {Icon && <Icon size={15} className="text-gray-400" />}
        {value}
      </p>
    </div>
  );
}

function Meta({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-2 text-gray-500">
      <Icon size={16} />
      <span>{label}:</span>
      <span className="font-medium text-gray-800">{value}</span>
    </div>
  );
}

function Label({ children }) {
  return (
    <p className="text-[11px] uppercase tracking-wide text-gray-400 mb-1">
      {children}
    </p>
  );
}

function Badge({ children }) {
  return (
    <span className="px-4 py-1.5 rounded-full bg-gray-100 text-sm text-gray-600">
      {children}
    </span>
  );
}