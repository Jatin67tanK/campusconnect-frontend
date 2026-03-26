import { useEffect, useState } from "react";
import {
  MdPerson,
  MdEmail,
  MdPhone,
  MdLocationOn,
  MdSchool,
  MdCalendarMonth,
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
      <div className="min-h-screen bg-[#F4F6FB] flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-3">
          <span className="w-8 h-8 rounded-full border-4 border-indigo-200
            border-t-indigo-500 animate-spin" />
          <p className="text-sm text-gray-400 font-medium">Loading profile…</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-[#F4F6FB] flex items-center justify-center font-sans">
        <p className="text-sm text-rose-500 font-medium">Failed to load profile.</p>
      </div>
    );
  }

  const fullName = `${profile.firstName} ${profile.lastName}`;
  const initials =
    (profile.firstName?.charAt(0) ?? "") +
    (profile.lastName?.charAt(0)  ?? "");

  return (
    <div className="min-h-screen bg-[#F4F6FB] overflow-x-hidden font-sans">

      {/* ── HEADER ── */}
      <header className={`fixed top-0 right-0 h-16 bg-white border-b border-gray-200
        shadow-sm transition-all duration-300 z-30
        ${open ? "left-64" : "left-20"}`}>
        <div className="h-full px-8 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-gray-900">Profile</h1>
            <p className="text-xs text-gray-400 hidden sm:block mt-0.5">
              Your academic identity at a glance.
            </p>
          </div>
          <div className="hidden md:flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-800 leading-tight">{fullName}</p>
              <p className="text-xs text-gray-400">
                {profile.course} · Sem {profile.semester}
              </p>
            </div>
            <div className="w-9 h-9 rounded-full ring-2 ring-indigo-200
              bg-indigo-100 text-indigo-600 flex items-center justify-center
              text-sm font-black">
              {initials}
            </div>
          </div>
        </div>
      </header>

      {/* ── MAIN ── */}
      <main className={`transition-all duration-300 pt-16 min-h-screen flex flex-col
        ${open ? "ml-64" : "ml-20"}`}>
        <div className="flex-1 flex flex-col px-8 py-8 gap-6">

          {/* PAGE TITLE */}
          <div>
            <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">
              Student Profile
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Academic Year {new Date().getFullYear()} · Semester {profile.semester}
            </p>
          </div>

          {/* ── HERO CARD ── */}
          <div className="bg-white rounded-2xl border border-gray-200 border-t-4
            border-t-indigo-500 shadow-sm">

            {/* Banner */}
            <div className="h-28 rounded-t-xl bg-gradient-to-r from-indigo-500
              via-indigo-400 to-violet-400 relative overflow-hidden">
              <div
                className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(45deg,transparent,transparent 10px,rgba(255,255,255,.15) 10px,rgba(255,255,255,.15) 20px)",
                }}
              />
            </div>

            {/* Avatar + Info */}
            <div className="px-8 pb-7">
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between
                gap-4 -mt-10 relative z-10">

                <div className="flex items-end gap-5">
                  {/* Initials avatar */}
                  <div className="w-20 h-20 rounded-2xl ring-4 ring-white shadow-lg
                    bg-indigo-100 text-indigo-600 flex items-center justify-center
                    text-2xl font-black shrink-0">
                    {initials}
                  </div>
                  <div className="mb-1">
                    <h2 className="text-xl font-extrabold text-gray-900
                      tracking-tight leading-tight">
                      {fullName}
                    </h2>
                    <p className="text-sm text-gray-500 mt-0.5">
                      Roll: {profile.rollNo} &nbsp;·&nbsp;
                      {profile.course} &nbsp;·&nbsp;
                      Semester {profile.semester}
                    </p>
                  </div>
                </div>

                {/* Active badge */}
                <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full
                  text-xs font-bold tracking-wide border self-start sm:self-auto sm:mb-1
                  ${profile.active
                    ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                    : "bg-gray-100 text-gray-400 border-gray-200"}`}>
                  <span className={`w-1.5 h-1.5 rounded-full
                    ${profile.active ? "bg-emerald-500 animate-pulse" : "bg-gray-400"}`} />
                  {profile.active ? "Active Student" : "Inactive"}
                </span>
              </div>
            </div>
          </div>

          {/* ── PERSONAL INFORMATION ── */}
          <Section title="Personal Information" accent="indigo">
            <InfoGrid>
              <InfoItem label="Full Name"     value={fullName}                  icon={MdPerson}     />
              <InfoItem label="Father's Name" value={profile.fatherName || "—"}                     />
              <InfoItem label="Mother's Name" value={profile.motherName || "—"}                     />
              <InfoItem label="Email Address" value={profile.email}             icon={MdEmail}      />
              <InfoItem label="Phone Number"  value={profile.phone}             icon={MdPhone}      />
              <InfoItem label="Address"       value={profile.address  || "—"}   icon={MdLocationOn} />
            </InfoGrid>
          </Section>

          {/* ── ACADEMIC DETAILS ── */}
          <Section title="Academic Details" accent="violet">
            <InfoGrid>
              <InfoItem label="Student ID"       value={profile.studentId}                          />
              <InfoItem label="Username"         value={profile.username}                           />
              <InfoItem label="Course"           value={profile.course}          icon={MdSchool}    />
              <InfoItem label="Department"       value={profile.department}      icon={MdSchool}    />
              <InfoItem label="Current Semester" value={`Semester ${profile.semester}`}
                                                                                icon={MdCalendarMonth} />
              <InfoItem label="Section"          value={profile.section}                            />
              <InfoItem label="Academic Year"    value={`${new Date().getFullYear()}`}
                                                                                icon={MdCalendarMonth} />
            </InfoGrid>
          </Section>

        </div>
      </main>
    </div>
  );
}

/* ── REUSABLE UI ── */

const accentBorderMap = {
  indigo:  "border-t-indigo-500",
  violet:  "border-t-violet-500",
  emerald: "border-t-emerald-500",
  rose:    "border-t-rose-500",
};

const accentDotMap = {
  indigo:  "bg-indigo-500",
  violet:  "bg-violet-500",
  emerald: "bg-emerald-500",
  rose:    "bg-rose-500",
};

function Section({ title, children, accent = "indigo" }) {
  return (
    <div className={`bg-white rounded-2xl border border-gray-200 border-t-4
      ${accentBorderMap[accent]} shadow-sm`}>
      <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3">
        <span className={`w-2 h-2 rounded-full ${accentDotMap[accent]}`} />
        <h3 className="font-bold text-sm tracking-wide text-gray-800 uppercase">
          {title}
        </h3>
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

function InfoGrid({ children }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6 text-sm">
      {children}
    </div>
  );
}

function InfoItem({ label, value, icon: Icon }) {
  return (
    <div className="flex flex-col gap-1">
      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
        {label}
      </p>
      <div className="flex items-center gap-2">
        {Icon && (
          <span className="w-7 h-7 rounded-lg bg-gray-100 flex items-center
            justify-center shrink-0">
            <Icon size={14} className="text-gray-500" />
          </span>
        )}
        <p className="font-semibold text-gray-800 leading-snug">{value ?? "—"}</p>
      </div>
    </div>
  );
}