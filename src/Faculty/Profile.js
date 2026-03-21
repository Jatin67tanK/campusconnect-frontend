import { useState, useEffect } from "react";
import {
  MdPerson,
  MdEmail,
  MdPhone,
  // MdLocationOn,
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
          getFacultySubjects()
        ]);

        if (profileRes.status === "SUCCESS") {
          setProfile(profileRes.data);
        }
        
        if (Array.isArray(subjectsRes)) {
          setSubjects(subjectsRes);
        }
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
      <div className="min-h-screen bg-[#f4f6f8] flex items-center justify-center">
        <div className="text-gray-500">Loading profile...</div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-[#f4f6f8] flex items-center justify-center">
        <div className="text-red-500">Failed to load profile</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f6f8]">
      {/* ================= FIXED HEADER ================= */}
      <header
        className={`fixed top-0 right-0 h-16 bg-white border-b z-40
        transition-all duration-300
        ${open ? "left-64" : "left-20"}`}
      >
        <div className="h-full px-8 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-gray-900">My Profile</h1>

          <div className="flex items-center gap-3">
            <Badge>{profile.facultyName}</Badge>
            <Badge>{profile.department}</Badge>
            <img
              src={`https://ui-avatars.com/api/?name=${encodeURIComponent(profile.facultyName)}&background=random`}
              className="w-9 h-9 rounded-full"
              alt="Profile"
            />
          </div>
        </div>
      </header>

      {/* ================= MAIN ================= */}
      <main
        className={`pt-24 transition-all duration-300
        ${open ? "ml-64" : "ml-20"}`}
      >
        <div className="max-w-screen-2xl mx-auto px-8 pb-10 space-y-6">
          {/* ================= TOP PROFILE CARD ================= */}
          <div className="bg-white rounded-2xl border px-10 py-8 flex items-center justify-between">
            <div className="flex items-center gap-8">
              <img
                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(profile.facultyName)}&background=random&size=160`}
                className="w-24 h-24 rounded-full"
                alt="Profile"
              />

              <div>
                <h2 className="text-2xl font-semibold text-gray-900">
                  {profile.facultyName}
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Faculty ID: {profile.facultyId}
                </p>

                <div className="flex gap-8 mt-4 text-sm text-gray-600">
                  <Meta icon={MdMenuBook} label="Department" value={profile.department} />
                  <Meta icon={MdWork} label="Status" value={profile.user?.active ? "Active" : "Inactive"} />
                </div>
              </div>
            </div>

            <span className={`px-4 py-1.5 rounded-full text-sm font-semibold ${
              profile.user?.active 
                ? "bg-green-100 text-green-600" 
                : "bg-red-100 text-red-600"
            }`}>
              {profile.user?.active ? "Active Faculty" : "Inactive"}
            </span>
          </div>

          {/* ================= GRID CONTENT ================= */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <Card title="Personal Information" icon={MdPerson}>
              <InfoGrid>
                <InfoItem label="Full Name" value={profile.facultyName} />
                <InfoItem label="Email Address" value={profile.user?.email || "N/A"} icon={MdEmail} />
                <InfoItem label="Phone Number" value={profile.phone || "N/A"} icon={MdPhone} />
                <InfoItem label="Username" value={profile.user?.username || "N/A"} icon={MdPerson} />
              </InfoGrid>
            </Card>

            <Card title="Academic Details" icon={MdSchool}>
              <InfoGrid>
                <InfoItem label="Department" value={profile.department} />
                <InfoItem 
                  label="Joining Year" 
                  value={profile.user?.createdAt ? new Date(profile.user.createdAt).getFullYear() : "N/A"} 
                  icon={MdCalendarMonth} 
                />
                <InfoItem label="Role" value={profile.user?.role || "N/A"} />

                <div className="md:col-span-2">
                  <Label>Classes Assigned</Label>
                  <div className="flex gap-2 flex-wrap mt-2">
                    {profile.assignedClasses && profile.assignedClasses.length > 0 ? (
                      profile.assignedClasses.map((cls) => (
                        <span
                          key={cls.classId}
                          className="px-3 py-1 rounded-md bg-gray-100 text-sm text-gray-700"
                        >
                          {cls.course?.courseName} - Sem {cls.semester} - Sec {cls.section}
                        </span>
                      ))
                    ) : (
                      <span className="text-sm text-gray-500">No classes assigned</span>
                    )}
                  </div>
                </div>

                <div className="md:col-span-2">
                  <Label>Subjects Teaching</Label>
                  <div className="flex gap-2 flex-wrap mt-2">
                    {subjects.length > 0 ? (
                      subjects.map((sub) => (
                        <span
                          key={sub.subjectId}
                          className="px-3 py-1 rounded-md bg-blue-100 text-sm text-blue-700"
                        >
                          {sub.subjectName}
                        </span>
                      ))
                    ) : (
                      <span className="text-sm text-gray-500">No subjects assigned</span>
                    )}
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
        <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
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