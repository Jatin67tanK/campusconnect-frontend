import { useEffect, useState } from "react";
import {
  MdEmail, MdPhone, MdLocationOn,
  MdSchool, MdCalendarMonth,
} from "react-icons/md";
import { useSidebar } from "../Context/SidebarContext";
import api from "../api/axiosConfig";

export default function StudentProfile() {
  const { open } = useSidebar();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await api.get("student/profile");
      setProfile(res.data.data);
    } catch (err) {
      console.error("Failed to fetch profile", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-400">Loading profile...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-red-400">Failed to load profile.</p>
      </div>
    );
  }

  const fullName = `${profile.firstName} ${profile.lastName}`;

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">

      {/* HEADER */}
      <header className={`fixed top-0 right-0 h-16 bg-white border-b transition-all duration-300 z-30 ${open ? "left-64" : "left-20"}`}>
        <div className="h-full px-8 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">Profile</h1>
          <div className="hidden md:flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-800">{fullName}</p>
              <p className="text-xs text-gray-500">{profile.course} - Sem {profile.semester}</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">
              {profile.firstName?.charAt(0)}{profile.lastName?.charAt(0)}
            </div>
          </div>
        </div>
      </header>

      {/* MAIN */}
      <main className={`pt-24 px-6 pb-12 transition-all duration-300 ${open ? "ml-64" : "ml-20"}`}>
        <div className="w-full max-w-[1100px]">

          {/* TOP CARD */}
          <div className="bg-white border rounded-2xl p-6 mb-8 flex flex-col md:flex-row md:items-center gap-6">
            <div className="flex items-center gap-6">

              {/* Avatar initials */}
              <div className="w-24 h-24 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-3xl font-bold">
                {profile.firstName?.charAt(0)}{profile.lastName?.charAt(0)}
              </div>

              <div>
                <h2 className="text-xl font-bold text-gray-900">{fullName}</h2>
                <p className="text-sm text-gray-500 mt-1">
                  Roll: {profile.rollNo} | {profile.course} | Semester {profile.semester}
                </p>
                <span className={`inline-flex items-center gap-2 mt-3 px-4 py-1.5 rounded-full text-sm font-semibold
                  ${profile.active ? "bg-blue-50 text-blue-600" : "bg-gray-100 text-gray-500"}`}>
                  ● {profile.active ? "Active Student" : "Inactive"}
                </span>
              </div>
            </div>
          </div>

          {/* PERSONAL INFO */}
          <Section title="Personal Information">
            <InfoGrid>
              <InfoItem label="Full Name"     value={fullName} />
              <InfoItem label="Father's Name" value={profile.fatherName || "—"} />
              <InfoItem label="Mother's Name" value={profile.motherName || "—"} />
              <InfoItem label="Email Address" value={profile.email}   icon={MdEmail} />
              <InfoItem label="Phone Number"  value={profile.phone}   icon={MdPhone} />
              <InfoItem label="Address"       value={profile.address || "—"} icon={MdLocationOn} />
            </InfoGrid>
          </Section>

          {/* ACADEMIC DETAILS */}
          <Section title="Academic Details">
            <InfoGrid>
              <InfoItem label="Student ID"       value={profile.studentId} />
              <InfoItem label="Username"         value={profile.username} />
              <InfoItem label="Course"           value={profile.course}      icon={MdSchool} />
              <InfoItem label="Department"       value={profile.department} />
              <InfoItem label="Current Semester" value={`Semester ${profile.semester}`} />
              <InfoItem label="Section"          value={profile.section} />
              <InfoItem label="Academic Year"    value={new Date().getFullYear()} icon={MdCalendarMonth} />
            </InfoGrid>
          </Section>

        </div>
      </main>
    </div>
  );
}

/* ── REUSABLE UI ── */
function Section({ title, children }) {
  return (
    <div className="bg-white border rounded-2xl mb-8">
      <div className="px-6 py-4 border-b">
        <h3 className="font-semibold text-gray-900">{title}</h3>
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

function InfoGrid({ children }) {
  return <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">{children}</div>;
}

function InfoItem({ label, value, icon: Icon }) {
  return (
    <div>
      <p className="text-xs uppercase text-gray-400 mb-1">{label}</p>
      <p className="font-medium text-gray-800 flex items-center gap-2">
        {Icon && <Icon size={16} />}
        {value ?? "—"}
      </p>
    </div>
  );
}