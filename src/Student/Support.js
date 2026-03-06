import { useSidebar } from "../Context/SidebarContext";

/* ================= HELP & SUPPORT ================= */

export default function HelpSupport() {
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
            Help & Support
          </h1>

          <div className="hidden md:flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-800">
                John Doe
              </p>
              <p className="text-xs text-gray-500">
                B.Tech CSE • Sem V
              </p>
            </div>

            <img
              src="https://i.pravatar.cc/40?img=11"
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
        <div className="max-w-4xl mx-auto">
          {/* ================= CARD ================= */}
          <div className="bg-white border rounded-xl shadow-sm px-10 py-10">
            {/* SUPPORT INFO */}
            <div className="text-center">
              <h2 className="text-sm font-semibold tracking-widest text-blue-600 uppercase">
                Support Information
              </h2>

              <p className="mt-4 text-gray-600 text-sm leading-relaxed max-w-2xl mx-auto">
                If you are facing technical difficulties or have queries
                regarding the portal, please refer to the details below.
                Our administrative team is dedicated to assisting you with
                any academic or technical issues.
              </p>
            </div>

            <div className="border-t my-10" />

            {/* CONTACT DETAILS */}
            <div className="text-center">
              <h3 className="text-sm font-semibold tracking-widest text-blue-600 uppercase mb-6">
                Contact Details
              </h3>

              <div className="space-y-4 max-w-xl mx-auto">
                <InfoRow label="Email" value="support@campusconnect.edu" />
                <InfoRow label="Contact Number" value="+1 234 567 890" />
                <InfoRow
                  label="Office Hours"
                  value="Mon - Fri, 09:00 AM - 05:00 PM"
                />
              </div>
            </div>

            <div className="border-t my-10" />

            {/* GUIDELINES */}
            <div className="text-center">
              <h3 className="text-sm font-semibold tracking-widest text-blue-600 uppercase mb-6">
                Guidelines
              </h3>

              <ul className="text-sm text-gray-600 space-y-3 max-w-2xl mx-auto text-left list-disc list-inside">
                <li>
                  Please mention your{" "}
                  <span className="font-semibold">
                    University Roll Number
                  </span>{" "}
                  in the subject line of all email correspondence.
                </li>

                <li>
                  Standard response time for email queries is usually{" "}
                  <span className="font-semibold">24–48 hours</span>{" "}
                  (excluding weekends).
                </li>

                <li>
                  For urgent issues regarding examination fees, please
                  visit the accounts department directly.
                </li>

                <li>
                  Ensure you have checked the{" "}
                  <span className="font-semibold">
                    FAQ section
                  </span>{" "}
                  and Student Handbook before contacting support.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

/* ================= INFO ROW ================= */

function InfoRow({ label, value }) {
  return (
    <div className="flex items-center justify-between bg-gray-50 border rounded-lg px-5 py-3 text-sm">
      <span className="text-gray-500 uppercase tracking-wide">
        {label}
      </span>
      <span className="font-medium text-gray-800">
        {value}
      </span>
    </div>
  );
}