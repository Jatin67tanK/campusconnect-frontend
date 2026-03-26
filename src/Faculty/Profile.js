import { useState, useEffect } from "react";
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
import { getFacultyProfile, getFacultySubjects } from "../api/facultyApi";

export default function Profile() {
  const { open } = useSidebar();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [subjects, setSubjects] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileRes, subjectsRes] = await Promise.all([
          getFacultyProfile(),
          getFacultySubjects(),
        ]);
        if (profileRes.status === "SUCCESS") setProfile(profileRes.data);
        if (Array.isArray(subjectsRes)) setSubjects(subjectsRes);
      } catch (error) {
        console.error("Error fetching profile:", error);
        alert("Failed to load profile data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F6FB] flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-3">
          <span className="w-8 h-8 rounded-full border-4 border-indigo-200 border-t-indigo-500 animate-spin" />
          <p className="text-sm text-gray-400 font-medium">Loading profile…</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-[#F4F6FB] flex items-center justify-center font-sans">
        <p className="text-sm text-red-500 font-medium">Failed to load profile.</p>
      </div>
    );
  }

  const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.facultyName)}&background=random&size=160`;
  const isActive = profile.user?.active;

  return (
    <div className="min-h-screen bg-[#F4F6FB] font-sans">

      {/* ── HEADER ── */}
      <header
        className={`fixed top-0 right-0 h-16 bg-white border-b border-gray-200
          shadow-sm transition-all duration-300 z-30
          ${open ? "left-64" : "left-20"}`}
      >
        <div className="h-full px-8 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-gray-900">My Profile</h1>
            <p className="text-xs text-gray-400 hidden sm:block mt-0.5">
              Your academic identity at a glance.
            </p>
          </div>
          <div className="hidden md:flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-800 leading-tight">
                {profile.facultyName}
              </p>
              <p className="text-xs text-gray-400">{profile.department}</p>
            </div>
            <img
              src={avatarUrl}
              alt=""
              className="w-9 h-9 rounded-full object-cover ring-2 ring-indigo-200"
            />
          </div>
        </div>
      </header>

      {/* ── MAIN ── */}
      <div className={`pt-16 transition-all duration-300 ${open ? "ml-64" : "ml-20"}`}>
        <div className="px-8 py-8 flex flex-col gap-6">

          {/* PAGE TITLE */}
          <div>
            <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">
              Faculty Profile
            </h2>
            <p className="text-sm text-gray-500 mt-1">Academic Year 2023–24</p>
          </div>

          {/* HERO CARD */}
          <div className="bg-white rounded-2xl border border-gray-200 border-t-4 border-t-indigo-500 shadow-sm">
            <div className="h-28 rounded-t-2xl bg-gradient-to-r from-indigo-500 via-indigo-400 to-violet-400 relative overflow-hidden">
              <div
                className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(45deg,transparent,transparent 10px,rgba(255,255,255,.15) 10px,rgba(255,255,255,.15) 20px)",
                }}
              />
            </div>
            <div className="px-8 pb-7">
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 -mt-10 relative z-10">
                <div className="flex items-end gap-5">
                  <img
                    src={avatarUrl}
                    alt=""
                    className="w-20 h-20 rounded-2xl object-cover ring-4 ring-white shadow-lg shrink-0"
                  />
                  <div className="mb-1">
                    <h2 className="text-xl font-extrabold text-gray-900 tracking-tight leading-tight">
                      {profile.facultyName}
                    </h2>
                    <p className="text-sm text-gray-500 mt-0.5">
                      Faculty ID: {profile.facultyId} ·{" "}
                      {profile.user?.role || "Faculty"}
                    </p>
                  </div>
                </div>
                <span
                  className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full
                    border text-xs font-bold self-start sm:self-auto sm:mb-1
                    ${isActive
                      ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                      : "bg-red-50 text-red-500 border-red-200"
                    }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full animate-pulse
                      ${isActive ? "bg-emerald-500" : "bg-red-400"}`}
                  />
                  {isActive ? "Active Faculty" : "Inactive"}
                </span>
              </div>
            </div>
          </div>

          {/* PERSONAL INFO */}
          <Section title="Personal Information" accent="indigo">
            <InfoGrid>
              <InfoItem
                label="Full Name"
                value={profile.facultyName}
                icon={MdPerson}
              />
              <InfoItem
                label="Email Address"
                value={profile.user?.email || "N/A"}
                icon={MdEmail}
              />
              <InfoItem
                label="Phone Number"
                value={profile.phone || "N/A"}
                icon={MdPhone}
              />
              <InfoItem
                label="Username"
                value={profile.user?.username || "N/A"}
                icon={MdPerson}
              />
            </InfoGrid>
          </Section>

          {/* ACADEMIC DETAILS */}
          <Section title="Academic Details" accent="violet">
            <InfoGrid>
              <InfoItem
                label="Department"
                value={profile.department}
                icon={MdSchool}
              />
             
              <InfoItem
                label="Joining Year"
                value={
                  profile.user?.createdAt
                    ? new Date(profile.user.createdAt).getFullYear()
                    : "N/A"
                }
                icon={MdCalendarMonth}
              />
              <InfoItem
                label="Status"
                value={isActive ? "Active" : "Inactive"}
                icon={MdMenuBook}
              />

              {/* Classes Assigned */}
              <div className="md:col-span-2">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                  Classes Assigned
                </p>
                <div className="flex gap-2 flex-wrap">
                  {profile.assignedClasses?.length > 0 ? (
                    profile.assignedClasses.map((cls) => (
                      <span
                        key={cls.classId}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold
                          bg-violet-50 text-violet-600 border border-violet-200"
                      >
                        {cls.course?.courseName} – Sem {cls.semester} – Sec{" "}
                        {cls.section}
                      </span>
                    ))
                  ) : (
                    <span className="text-sm text-gray-400">
                      No classes assigned
                    </span>
                  )}
                </div>
              </div>

              {/* Subjects Teaching */}
              <div className="md:col-span-2">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                  Subjects Teaching
                </p>
                <div className="flex gap-2 flex-wrap">
                  {subjects.length > 0 ? (
                    subjects.map((sub) => (
                      <span
                        key={sub.subjectId}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold
                          bg-indigo-50 text-indigo-600 border border-indigo-200"
                      >
                        {sub.subjectName}
                      </span>
                    ))
                  ) : (
                    <span className="text-sm text-gray-400">
                      No subjects assigned
                    </span>
                  )}
                </div>
              </div>
            </InfoGrid>
          </Section>

        </div>
      </div>
    </div>
  );
}

/* ── REUSABLE COMPONENTS ── */

const accentBorderMap = {
  indigo: "border-t-indigo-500",
  violet: "border-t-violet-500",
};
const accentDotMap = {
  indigo: "bg-indigo-500",
  violet: "bg-violet-500",
};

function Section({ title, children, accent = "indigo" }) {
  return (
    <div
      className={`bg-white rounded-2xl border border-gray-200 border-t-4
        ${accentBorderMap[accent]} shadow-sm`}
    >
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
          <span className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
            <Icon size={14} className="text-gray-500" />
          </span>
        )}
        <p className="font-semibold text-gray-800 leading-snug">{value}</p>
      </div>
    </div>
  );
}