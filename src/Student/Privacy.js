import { useSidebar } from "../Context/SidebarContext";

/* ================= PRIVACY POLICY ================= */

export default function PrivacyPolicy() {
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
            Privacy Policy
          </h1>

          <div className="hidden md:flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-800">
                John Doe
              </p>
              <p className="text-xs text-gray-500">
                CS • Semester 4
              </p>
            </div>

            <img
              src="https://i.pravatar.cc/40?img=15"
              alt="User"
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
          <div className="bg-white border rounded-xl shadow-sm p-8">
            {/* INTRO */}
            <p className="text-gray-700 text-sm leading-relaxed mb-8">
              CampusConnect is committed to protecting the privacy and
              security of its users. This policy outlines how we handle
              your data within our academic ecosystem.
            </p>

            {/* INFORMATION COLLECTED */}
            <Section title="Information Collected">
              <ul className="list-disc list-inside space-y-2">
                <li>
                  Student personal information (Name, ID, Contact
                  Details)
                </li>
                <li>Academic and attendance records</li>
                <li>Fee and payment-related information</li>
              </ul>
            </Section>

            {/* USE OF INFORMATION */}
            <Section title="Use of Information">
              <ul className="list-disc list-inside space-y-2">
                <li>For academic and administrative purposes</li>
                <li>For internal college operations only</li>
                <li>
                  To improve system functionality and user experience
                </li>
              </ul>
            </Section>

            {/* DATA SECURITY */}
            <Section title="Data Security">
              <p className="text-sm leading-relaxed text-gray-700">
                All information is stored securely on encrypted servers
                and is accessible only to authorized college
                authorities. We implement strict access controls to
                prevent unauthorized data exposure.
              </p>
            </Section>

            {/* USER CONSENT */}
            <Section title="User Consent">
              <div className="bg-gray-50 border rounded-lg px-5 py-4 text-sm text-gray-700">
                By using CampusConnect, users consent to the collection
                and use of information as described in this policy.
              </div>
            </Section>
          </div>

          {/* FOOTER */}
          <p className="text-center text-xs text-gray-400 mt-8">
            © 2024 CampusConnect. All rights reserved.
          </p>
        </div>
      </main>
    </div>
  );
}

/* ================= SECTION ================= */

function Section({ title, children }) {
  return (
    <div className="mb-8">
      <h3 className="text-blue-600 font-semibold mb-3">
        {title}
      </h3>
      <div className="text-gray-700 text-sm">
        {children}
      </div>
    </div>
  );
}