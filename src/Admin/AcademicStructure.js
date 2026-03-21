import React, { useState, useEffect, useMemo } from "react";
import { Search, Plus, Pencil, Trash2, Users, BookOpen, Building2, GraduationCap, DollarSign, Filter, X, ChevronDown } from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";
import * as API from "../api/adminApi";

export default function AcademicStructure() {
  const { open } = useSidebar();

  // State
  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [hods, setHods] = useState([]);
  const [faculties, setFaculties] = useState([]);

  const [selectedDept, setSelectedDept] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedClass, setSelectedClass] = useState(null);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    minFee: "",
    maxFee: "",
    semester: "",
    status: "all", // all, active, inactive
  });

  // Modals
  const [deptModal, setDeptModal] = useState(null);
  const [courseModal, setCourseModal] = useState(null);
  const [classModal, setClassModal] = useState(null);
  const [subjectModal, setSubjectModal] = useState(null);
  const [facultyModal, setFacultyModal] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  // FETCH DATA
  useEffect(() => {
    fetchDepartments();
    fetchHods();
    fetchFaculties();
  }, []);

  useEffect(() => {
    if (selectedDept) {
      fetchCourses(selectedDept.departmentId);
      setSelectedCourse(null);
      setSelectedClass(null);
    }
  }, [selectedDept]);

  useEffect(() => {
    if (selectedCourse) {
      fetchClasses(selectedCourse.courseId);
      setSelectedClass(null);
    }
  }, [selectedCourse]);

  useEffect(() => {
    if (selectedClass) {
      fetchSubjects(selectedClass.classId);
    }
  }, [selectedClass]);

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      const res = await API.getDepartments();
      setDepartments(res.data.data || []);
    } catch (err) {
      console.error("Failed to fetch departments", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCourses = async (deptId) => {
    try {
      const res = await API.getCoursesByDepartment(deptId);
      setCourses(res.data.data || []);
    } catch (err) {
      setCourses([]);
    }
  };

  const fetchClasses = async (courseId) => {
    try {
      const res = await API.getClassesByCourse(courseId);
      setClasses(res.data.data || []);
    } catch (err) {
      setClasses([]);
    }
  };

  const fetchSubjects = async (classId) => {
    try {
      const res = await API.getSubjectsByClass(classId);
      setSubjects(res.data.data || []);
    } catch (err) {
      setSubjects([]);
    }
  };

  const fetchHods = async () => {
    try {
      const res = await API.getHods();
      setHods(res.data.data || []);
    } catch (err) {
      setHods([]);
    }
  };

  const fetchFaculties = async () => {
    try {
      const res = await API.getFaculties();
      setFaculties(res.data.data || []);
    } catch (err) {
      setFaculties([]);
    }
  };

  // CRUD OPERATIONS (Retained logic)
  const saveDepartment = async (data) => {
    try {
      if (data.departmentId) {
        await API.updateDepartment(data.departmentId, data);
      } else {
        await API.createDepartment(data);
      }
      setDeptModal(null);
      fetchDepartments();
      if (selectedDept?.departmentId === data.departmentId) {
        setSelectedDept({ ...selectedDept, ...data });
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to save department");
    }
  };

  const deleteDepartment = async (id) => {
    try {
      await API.deleteDepartment(id);
      setDeleteConfirm(null);
      if (selectedDept?.departmentId === id) setSelectedDept(null);
      fetchDepartments();
    } catch (err) {
      alert(err.response?.data?.message || "Cannot delete department");
      setDeleteConfirm(null);
    }
  };

// Locate this function in your AcademicStructure component 
const saveCourse = async (data) => {
  try {
    if (data.courseId) {
      // ✅ FIX: Pass only the 'data' object
      await API.updateCourse(data); 
    } else {
      await API.createCourse({ ...data, departmentId: selectedDept.departmentId });
    }
    setCourseModal(null);
    fetchCourses(selectedDept.departmentId);
  } catch (err) {
    alert(err.response?.data?.message || "Failed to save course");
  }
};
  const deleteCourse = async (id) => {
    try {
      await API.deleteCourse(id);
      setDeleteConfirm(null);
      if (selectedCourse?.courseId === id) setSelectedCourse(null);
      fetchCourses(selectedDept.departmentId);
    } catch (err) {
      alert(err.response?.data?.message || "Cannot delete course");
      setDeleteConfirm(null);
    }
  };

  const saveClass = async (data) => {
    try {
      if (data.classId) {
        await API.updateClass(data.classId, data);
      } else {
        await API.createClass({ ...data, courseId: selectedCourse.courseId });
      }
      setClassModal(null);
      fetchClasses(selectedCourse.courseId);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to save class");
    }
  };

  const deleteClass = async (id) => {
    try {
      await API.deleteClass(id);
      setDeleteConfirm(null);
      if (selectedClass?.classId === id) setSelectedClass(null);
      fetchClasses(selectedCourse.courseId);
    } catch (err) {
      alert(err.response?.data?.message || "Cannot delete class");
      setDeleteConfirm(null);
    }
  };

  const saveSubject = async (data) => {
    try {
      if (data.subjectId) {
        await API.updateSubject(data.subjectId, data);
      } else {
        await API.createSubject({ ...data, classId: selectedClass.classId });
      }
      setSubjectModal(null);
      fetchSubjects(selectedClass.classId);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to save subject");
    }
  };

  const deleteSubject = async (id) => {
    try {
      await API.deleteSubject(id);
      setDeleteConfirm(null);
      fetchSubjects(selectedClass.classId);
    } catch (err) {
      alert(err.response?.data?.message || "Cannot delete subject");
      setDeleteConfirm(null);
    }
  };

  const toggleSubjectStatus = async (id) => {
    try {
      await API.toggleSubjectStatus(id);
      fetchSubjects(selectedClass.classId);
    } catch (err) {
      alert("Failed to toggle status");
    }
  };

  const assignFacultyToSubject = async (subjectId, facultyId) => {
    try {
      await API.assignFaculty(subjectId, facultyId);
      setFacultyModal(null);
      fetchSubjects(selectedClass.classId);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to assign faculty");
    }
  };

  // ══════════════════════════════════════════════════════════════════════
  // MODERN FILTER LOGIC
  // ══════════════════════════════════════════════════════════════════════
  const filteredDepts = useMemo(() => {
    return departments.filter((d) =>
      d.departmentName.toLowerCase().includes(search.toLowerCase())
    );
  }, [departments, search]);

  const filteredCourses = useMemo(() => {
    return courses.filter((c) => {
      const matchesSearch = c.courseName.toLowerCase().includes(search.toLowerCase());
      const matchesMinFee = filters.minFee ? c.feeAmount >= Number(filters.minFee) : true;
      const matchesMaxFee = filters.maxFee ? c.feeAmount <= Number(filters.maxFee) : true;
      return matchesSearch && matchesMinFee && matchesMaxFee;
    });
  }, [courses, search, filters]);

  const filteredClasses = useMemo(() => {
    return classes.filter((cls) => {
      return filters.semester ? cls.semester === Number(filters.semester) : true;
    });
  }, [classes, filters.semester]);

  const filteredSubjects = useMemo(() => {
    return subjects.filter((s) => {
      const matchesStatus = filters.status === "all" ? true : 
                            filters.status === "active" ? s.active : !s.active;
      return matchesStatus;
    });
  }, [subjects, filters.status]);

  const breadcrumb = () => {
    const parts = [];
    if (selectedDept) parts.push(selectedDept.departmentName);
    if (selectedCourse) parts.push(selectedCourse.courseName);
    if (selectedClass) parts.push(`Sem ${selectedClass.semester} ${selectedClass.section}`);
    return parts.join(" → ");
  };

  const resetFilters = () => {
    setSearch("");
    setFilters({ minFee: "", maxFee: "", semester: "", status: "all" });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* HEADER */}
      <header
        className={`fixed top-0 z-30 bg-white border-b transition-all duration-300 ${
          open ? "left-64" : "left-20"
        } right-0`}
      >
        <div className="h-16 px-8 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Academic Structure</h1>
            <p className="text-sm text-gray-500">
              {breadcrumb() || "Manage departments, courses, classes, and subjects"}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative w-64 hidden lg:block">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search across panels..."
                className="w-full h-10 pl-10 pr-4 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <button 
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium transition-all ${
                showFilters ? "bg-blue-50 border-blue-200 text-blue-600" : "bg-white text-gray-600 hover:bg-gray-50"
              }`}
            >
              <Filter size={16} />
              Filters
              {(filters.semester || filters.minFee || filters.maxFee || filters.status !== "all") && (
                <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
              )}
            </button>
          </div>
        </div>

        {/* EXPANDABLE FILTER BAR */}
        <div className={`overflow-hidden transition-all duration-300 bg-white border-b ${showFilters ? "max-h-64 opacity-100" : "max-h-0 opacity-0"}`}>
          <div className="px-8 py-4 flex flex-wrap gap-6 items-end">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Fee Range (₹)</label>
              <div className="flex items-center gap-2">
                <input 
                  type="number" placeholder="Min" value={filters.minFee} 
                  onChange={(e) => setFilters({...filters, minFee: e.target.value})}
                  className="w-24 h-9 px-3 rounded-lg border text-sm focus:ring-2 focus:ring-blue-100 outline-none"
                />
                <span className="text-gray-400">-</span>
                <input 
                  type="number" placeholder="Max" value={filters.maxFee} 
                  onChange={(e) => setFilters({...filters, maxFee: e.target.value})}
                  className="w-24 h-9 px-3 rounded-lg border text-sm focus:ring-2 focus:ring-blue-100 outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Semester</label>
              <select 
                value={filters.semester} 
                onChange={(e) => setFilters({...filters, semester: e.target.value})}
                className="w-32 h-9 px-3 rounded-lg border text-sm bg-white focus:ring-2 focus:ring-blue-100 outline-none"
              >
                <option value="">All Semesters</option>
                {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Subject Status</label>
              <div className="flex bg-gray-100 p-1 rounded-lg">
                {['all', 'active', 'inactive'].map((s) => (
                  <button
                    key={s}
                    onClick={() => setFilters({...filters, status: s})}
                    className={`px-3 py-1 text-xs capitalize rounded-md transition-all ${
                      filters.status === s ? "bg-white shadow-sm text-blue-600 font-bold" : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <button 
              onClick={resetFilters}
              className="h-9 px-4 text-sm text-red-500 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-2 mb-0.5"
            >
              <X size={14} /> Clear All
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT - 4 PANELS */}
      <main className={`pt-20 px-6 pb-8 transition-all duration-300 ${showFilters ? "mt-24" : "mt-0"}`}>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          <DepartmentPanel
            departments={filteredDepts}
            selected={selectedDept}
            onSelect={setSelectedDept}
            onCreate={() => setDeptModal("add")}
            onEdit={(dept) => setDeptModal(dept)}
            onDelete={(id, name) => setDeleteConfirm({ type: "dept", id, name })}
            loading={loading}
          />

          {selectedDept ? (
            <CoursePanel
              courses={filteredCourses}
              selected={selectedCourse}
              onSelect={setSelectedCourse}
              onCreate={() => setCourseModal("add")}
              onEdit={(course) => setCourseModal(course)}
              onDelete={(id, name) => setDeleteConfirm({ type: "course", id, name })}
            />
          ) : <EmptyState icon={<GraduationCap size={40}/>} text="Select a Department to view Courses" />}

          {selectedCourse ? (
            <ClassPanel
              classes={filteredClasses}
              selected={selectedClass}
              onSelect={setSelectedClass}
              onCreate={() => setClassModal("add")}
              onEdit={(cls) => setClassModal(cls)}
              onDelete={(id, name) => setDeleteConfirm({ type: "class", id, name })}
            />
          ) : <EmptyState icon={<Users size={40}/>} text="Select a Course to view Classes" />}

          {selectedClass ? (
            <SubjectPanel
              subjects={filteredSubjects}
              onCreate={() => setSubjectModal("add")}
              onEdit={(subj) => setSubjectModal(subj)}
              onDelete={(id, name) => setDeleteConfirm({ type: "subject", id, name })}
              onToggleStatus={toggleSubjectStatus}
              onAssignFaculty={(subject) => setFacultyModal(subject)}
            />
          ) : <EmptyState icon={<BookOpen size={40}/>} text="Select a Class to view Subjects" />}
        </div>
      </main>

      {/* MODAL COMPONENTS (Rendered as per original logic) */}
      {deptModal && <DepartmentModal data={deptModal === "add" ? null : deptModal} hods={hods} onClose={() => setDeptModal(null)} onSave={saveDepartment} />}
     {courseModal && (
  <CourseModal 
    data={courseModal === "add" ? null : courseModal} 
    departmentName={selectedDept?.departmentName}
    departmentId={selectedDept?.departmentId} // ✅ Pass this down
    onClose={() => setCourseModal(null)} 
    onSave={saveCourse} 
  />
)}
      {classModal && <ClassModal data={classModal === "add" ? null : classModal} courseName={selectedCourse?.courseName} onClose={() => setClassModal(null)} onSave={saveClass} />}
      {subjectModal && <SubjectModal data={subjectModal === "add" ? null : subjectModal} classInfo={selectedClass} onClose={() => setSubjectModal(null)} onSave={saveSubject} />}
      {facultyModal && <FacultyAssignModal subject={facultyModal} classId={selectedClass.classId} onClose={() => setFacultyModal(null)} onAssign={assignFacultyToSubject} />}
      {deleteConfirm && (
        <ConfirmDelete
          name={deleteConfirm.name}
          type={deleteConfirm.type}
          onCancel={() => setDeleteConfirm(null)}
          onConfirm={() => {
            if (deleteConfirm.type === "dept") deleteDepartment(deleteConfirm.id);
            else if (deleteConfirm.type === "course") deleteCourse(deleteConfirm.id);
            else if (deleteConfirm.type === "class") deleteClass(deleteConfirm.id);
            else deleteSubject(deleteConfirm.id);
          }}
        />
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════
// HELPER COMPONENTS
// ══════════════════════════════════════════════════════════════════════

function EmptyState({ icon, text }) {
  return (
    <div className="bg-gray-50 rounded-2xl border border-dashed border-gray-300 flex flex-col items-center justify-center p-12 text-center text-gray-400">
      <div className="mb-4 opacity-20">{icon}</div>
      <p className="text-sm font-medium leading-relaxed">{text}</p>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════
// PANEL & MODAL COMPONENTS (Sub-components from original file)
// ══════════════════════════════════════════════════════════════════════

function DepartmentPanel({ departments, selected, onSelect, onCreate, onEdit, onDelete, loading }) {
  return (
    <div className="bg-white rounded-2xl border shadow-sm flex flex-col overflow-hidden">
      <div className="p-4 border-b flex justify-between items-center bg-white sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-500">
            <Building2 size={18} />
          </div>
          <h2 className="font-bold text-gray-800">Departments</h2>
        </div>
        <button onClick={onCreate} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors">
          <Plus size={20} />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto max-h-[calc(100vh-280px)]">
        {loading ? (
          <div className="p-8 text-center text-gray-400 animate-pulse">Loading departments...</div>
        ) : departments.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            <Building2 size={32} className="mx-auto mb-2 opacity-20" />
            <p className="text-xs">No departments found</p>
          </div>
        ) : (
          departments.map((dept) => (
            <div
              key={dept.departmentId}
              onClick={() => onSelect(dept)}
              className={`p-4 border-b cursor-pointer transition-all ${
                selected?.departmentId === dept.departmentId
                  ? "bg-blue-50 border-l-4 border-l-blue-500 shadow-sm"
                  : "hover:bg-gray-50 border-l-4 border-l-transparent"
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900 text-sm leading-tight">{dept.departmentName}</h3>
                  <p className="text-[11px] font-medium text-gray-500 mt-1 flex items-center gap-1">
                    <Users size={10} /> HOD: {dept.hod?.fullName || "Not assigned"}
                  </p>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                   <button onClick={(e) => { e.stopPropagation(); onEdit(dept); }} className="p-1.5 rounded hover:bg-blue-100 text-gray-500 hover:text-blue-600">
                    <Pencil size={14} />
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); onDelete(dept.departmentId, dept.departmentName); }} className="p-1.5 rounded hover:bg-red-50 text-red-400 hover:text-red-600">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function CoursePanel({ courses, selected, onSelect, onCreate, onEdit, onDelete }) {
  return (
    <div className="bg-white rounded-2xl border shadow-sm flex flex-col overflow-hidden animate-in fade-in slide-in-from-left-4">
      <div className="p-4 border-b flex justify-between items-center bg-white sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center text-green-500">
            <GraduationCap size={18} />
          </div>
          <h2 className="font-bold text-gray-800">Courses</h2>
        </div>
        <button onClick={onCreate} className="p-1.5 rounded-lg hover:bg-green-50 text-green-600 transition-colors">
          <Plus size={20} />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto max-h-[calc(100vh-280px)]">
        {courses.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            <GraduationCap size={32} className="mx-auto mb-2 opacity-20" />
            <p className="text-xs">No courses available</p>
          </div>
        ) : (
          courses.map((course) => (
            <div
              key={course.courseId}
              onClick={() => onSelect(course)}
              className={`p-4 border-b cursor-pointer transition-all ${
                selected?.courseId === course.courseId
                  ? "bg-green-50 border-l-4 border-l-green-500 shadow-sm"
                  : "hover:bg-gray-50 border-l-4 border-l-transparent"
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900 text-sm leading-tight">{course.courseName}</h3>
                  <div className="flex items-center gap-1 mt-1.5">
                    <div className="bg-green-100 text-green-700 text-[10px] px-2 py-0.5 rounded-full font-bold">
                      ₹{course.feeAmount?.toLocaleString()}
                    </div>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={(e) => { e.stopPropagation(); onEdit(course); }} className="p-1.5 rounded hover:bg-green-100 text-gray-500">
                    <Pencil size={14} />
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); onDelete(course.courseId, course.courseName); }} className="p-1.5 rounded hover:bg-red-50 text-red-400">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function ClassPanel({ classes, selected, onSelect, onCreate, onEdit, onDelete }) {
  return (
    <div className="bg-white rounded-2xl border shadow-sm flex flex-col overflow-hidden animate-in fade-in slide-in-from-left-4">
      <div className="p-4 border-b flex justify-between items-center bg-white sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center text-purple-500">
            <Users size={18} />
          </div>
          <h2 className="font-bold text-gray-800">Classes</h2>
        </div>
        <button onClick={onCreate} className="p-1.5 rounded-lg hover:bg-purple-50 text-purple-600 transition-colors">
          <Plus size={20} />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto max-h-[calc(100vh-280px)]">
        {classes.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            <Users size={32} className="mx-auto mb-2 opacity-20" />
            <p className="text-xs">No classes found</p>
          </div>
        ) : (
          classes.map((cls) => (
            <div
              key={cls.classId}
              onClick={() => onSelect(cls)}
              className={`p-4 border-b cursor-pointer transition-all ${
                selected?.classId === cls.classId
                  ? "bg-purple-50 border-l-4 border-l-purple-500 shadow-sm"
                  : "hover:bg-gray-50 border-l-4 border-l-transparent"
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900 text-sm">Sem {cls.semester} - {cls.section}</h3>
                  <p className="text-[11px] text-gray-500 mt-1 font-medium italic">Cap: {cls.maxCapacity} Students</p>
                </div>
                <div className="flex gap-1">
                  {/* <button onClick={(e) => { e.stopPropagation(); onEdit(cls); }} className="p-1.5 rounded hover:bg-purple-100 text-gray-500">
                    <Pencil size={14} />
                  </button> */}
                  <button onClick={(e) => { e.stopPropagation(); onDelete(cls.classId, `Sem ${cls.semester} ${cls.section}`); }} className="p-1.5 rounded hover:bg-red-50 text-red-400">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function SubjectPanel({ subjects, onCreate, onEdit, onDelete, onToggleStatus, onAssignFaculty }) {
  return (
    <div className="bg-white rounded-2xl border shadow-sm flex flex-col overflow-hidden animate-in fade-in slide-in-from-left-4">
      <div className="p-4 border-b flex justify-between items-center bg-white sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center text-orange-500">
            <BookOpen size={18} />
          </div>
          <h2 className="font-bold text-gray-800">Subjects</h2>
        </div>
        <button onClick={onCreate} className="p-1.5 rounded-lg hover:bg-orange-50 text-orange-600 transition-colors">
          <Plus size={20} />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto max-h-[calc(100vh-280px)]">
        {subjects.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            <BookOpen size={32} className="mx-auto mb-2 opacity-20" />
            <p className="text-xs">No subjects yet</p>
          </div>
        ) : (
          subjects.map((subj) => (
            <div key={subj.subjectId} className="p-4 border-b hover:bg-gray-50 transition-colors group">
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1 pr-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-gray-900 text-sm leading-tight">{subj.subjectName}</h3>
                    <span className={`text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded font-bold ${subj.active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                      {subj.active ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-500 mt-1.5 flex items-center gap-1">
                    <span className="font-semibold text-gray-400">Faculty:</span> {subj.facultyName || "Unassigned"}
                  </p>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => onToggleStatus(subj.subjectId)} className="p-1.5 rounded hover:bg-orange-100 text-gray-400 hover:text-orange-600" title="Toggle Active">
                    <Users size={14} />
                  </button>
                  <button onClick={() => onEdit(subj)} className="p-1.5 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-600">
                    <Pencil size={14} />
                  </button>
                  <button onClick={() => onDelete(subj.subjectId, subj.subjectName)} className="p-1.5 rounded hover:bg-red-50 text-red-300 hover:text-red-500">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <button
                onClick={() => onAssignFaculty(subj)}
                className="w-full text-[11px] font-bold bg-gray-50 text-gray-600 py-2 rounded-xl hover:bg-orange-500 hover:text-white transition-all border border-gray-100"
              >
                {subj.facultyName === "Unassigned" ? "Assign Teacher" : "Change Teacher"}
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════
// MODAL SUB-COMPONENTS (Retained & Optimized)
// ══════════════════════════════════════════════════════════════════════

function DepartmentModal({ data, hods, onClose, onSave }) {
  const isEdit = !!data;
  const [form, setForm] = useState({ departmentId: data?.departmentId || null, departmentName: data?.departmentName || "", hodId: data?.hod?.hodId || "" });
  const [errors, setErrors] = useState({});

  const submit = () => {
    if (!form.departmentName.trim()) {
      setErrors({ departmentName: "Name is required" });
      return;
    }
    onSave({ ...form, hodId: form.hodId ? Number(form.hodId) : null });
  };

  return (
    <Modal title={isEdit ? "Edit Department" : "Add Department"} onClose={onClose}>
      <div className="p-6 space-y-5">
        <Field label="Department Name" error={errors.departmentName}>
          <input value={form.departmentName} onChange={(e) => setForm({ ...form, departmentName: e.target.value })} placeholder="e.g. Science" className={inputClass(errors.departmentName)} />
        </Field>
        <Field label="HOD Assignment (Optional)">
          <select value={form.hodId} onChange={(e) => setForm({ ...form, hodId: e.target.value })} className={inputClass()}>
            <option value="">— Choose HOD —</option>
            {hods.map((h) => <option key={h.hodId} value={h.hodId}>{h.fullName}</option>)}
          </select>
        </Field>
      </div>
      <ModalFooter onClose={onClose} onSave={submit} saveLabel={isEdit ? "Update" : "Create"} />
    </Modal>
  );
}

function CourseModal({ data, departmentName, departmentId, onClose, onSave }) {
  const isEdit = !!data;
  
  // ✅ Initialize departmentId in the form state
  const [form, setForm] = useState({ 
    courseId: data?.courseId || null, 
    courseName: data?.courseName || "", 
    feeAmount: data?.feeAmount || 0,
    departmentId: data?.departmentId || departmentId // Use existing or parent ID
  });
  
  const [errors, setErrors] = useState({});

  const submit = () => {
    if (!form.courseName.trim()) { 
      setErrors({ courseName: "Name is required" }); 
      return; 
    }
    onSave(form);
  };

  return (
    <Modal title={isEdit ? "Edit Course" : `New Course in ${departmentName}`} onClose={onClose}>
      <div className="p-6 space-y-5">
        <Field label="Course Name" error={errors.courseName}>
          <input 
            value={form.courseName} 
            onChange={(e) => setForm({ ...form, courseName: e.target.value })} 
            placeholder="e.g. B.Tech" 
            className={inputClass(errors.courseName)} 
          />
        </Field>
        <Field label="Yearly Fee (₹)">
          <input 
            type="number" 
            value={form.feeAmount} 
            onChange={(e) => setForm({ ...form, feeAmount: Number(e.target.value) })} 
            className={inputClass()} 
          />
        </Field>
      </div>
      <ModalFooter 
        onClose={onClose} 
        onSave={submit} 
        saveLabel={isEdit ? "Save Changes" : "Create Course"} 
      />
    </Modal>
  );
}

function ClassModal({ data, courseName, onClose, onSave }) {
  const isEdit = !!data;
  const [form, setForm] = useState({ classId: data?.classId || null, semester: data?.semester || "", section: data?.section || "A", maxCapacity: data?.maxCapacity || 60 });
  const [errors, setErrors] = useState({});

  const submit = () => {
    if (!form.semester) { setErrors({ semester: "Required" }); return; }
    onSave({ ...form, semester: Number(form.semester), maxCapacity: Number(form.maxCapacity) });
  };

  return (
    <Modal title={isEdit ? "Edit Class" : `Add Class to ${courseName}`} onClose={onClose}>
      <div className="p-6 space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Semester" error={errors.semester}>
            <select value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} className={inputClass(errors.semester)}>
              <option value="">Select</option>
              {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Sem {s}</option>)}
            </select>
          </Field>
          <Field label="Section">
            <input value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value.toUpperCase() })} maxLength="1" className={inputClass()} />
          </Field>
        </div>
        <Field label="Max Student Capacity">
          <input type="number" value={form.maxCapacity} onChange={(e) => setForm({ ...form, maxCapacity: Number(e.target.value) })} className={inputClass()} />
        </Field>
      </div>
      <ModalFooter onClose={onClose} onSave={submit} saveLabel={isEdit ? "Update" : "Add Class"} />
    </Modal>
  );
}

function SubjectModal({ data, classInfo, onClose, onSave }) {
  const isEdit = !!data;
  const [form, setForm] = useState({ subjectId: data?.subjectId || null, subjectName: data?.subjectName || "" });
  const [errors, setErrors] = useState({});

  const submit = () => {
    if (!form.subjectName.trim()) { setErrors({ subjectName: "Name required" }); return; }
    onSave(form);
  };

  return (
    <Modal title={isEdit ? "Edit Subject" : "New Subject"} onClose={onClose}>
      <div className="p-6 space-y-4">
        <Field label="Subject Name" error={errors.subjectName}>
          <input value={form.subjectName} onChange={(e) => setForm({ ...form, subjectName: e.target.value })} className={inputClass(errors.subjectName)} />
        </Field>
        <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 flex gap-3">
          <div className="text-blue-500 font-bold">ℹ</div>
          <p className="text-xs text-blue-700 leading-relaxed">Teachers can be assigned after subject creation. Use the Subject Panel's assign button.</p>
        </div>
      </div>
      <ModalFooter onClose={onClose} onSave={submit} saveLabel={isEdit ? "Update" : "Create"} />
    </Modal>
  );
}

function FacultyAssignModal({ subject, onClose, onAssign }) {
  const [faculties, setFaculties] = useState([]);
  const [selectedFaculty, setSelectedFaculty] = useState(subject.facultyId || "");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAvailable = async () => {
      try {
        const res = await API.getAvailableFaculty(subject.subjectId);
        setFaculties(res.data.data || []);
      } finally { setLoading(false); }
    };
    fetchAvailable();
  }, [subject.subjectId]);

  return (
    <Modal title={`Assign Teacher: ${subject.subjectName}`} onClose={onClose}>
      <div className="p-6 space-y-4">
        <Field label="Choose Teacher">
          {loading ? <div className="p-4 text-center">Loading teachers...</div> : (
            <select value={selectedFaculty} onChange={(e) => setSelectedFaculty(e.target.value)} className={inputClass()}>
              <option value="">— Select Teacher —</option>
              {faculties.map(f => <option key={f.facultyId} value={f.facultyId}>{f.facultyName}</option>)}
            </select>
          )}
        </Field>
      </div>
      <ModalFooter onClose={onClose} onSave={() => onAssign(subject.subjectId, selectedFaculty)} saveLabel="Confirm Assignment" disabled={!selectedFaculty} />
    </Modal>
  );
}

function ConfirmDelete({ name, type, onCancel, onConfirm }) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md text-center transform animate-in zoom-in-95 duration-200">
        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <Trash2 size={32} className="text-red-500" />
        </div>
        <h3 className="text-2xl font-black text-gray-900 mb-3">Confirm Deletion</h3>
        <p className="text-gray-500 text-sm leading-relaxed mb-8">You are about to permanently delete <span className="text-gray-900 font-bold">"{name}"</span>. This action cannot be undone.</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-3.5 px-4 border border-gray-200 rounded-2xl font-bold text-gray-600 hover:bg-gray-50 transition-all">Go Back</button>
          <button onClick={onConfirm} className="flex-1 py-3.5 px-4 bg-red-600 rounded-2xl font-bold text-white hover:bg-red-700 shadow-lg shadow-red-200 transition-all">Yes, Delete</button>
        </div>
      </div>
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
        <div className="p-6 border-b flex justify-between items-center bg-gray-50/50">
          <h2 className="font-black text-xl text-gray-900 tracking-tight">{title}</h2>
          <button onClick={onClose} className="p-2 hover:bg-white rounded-full transition-colors text-gray-400 hover:text-gray-900">✕</button>
        </div>
        <div className="overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
}

function ModalFooter({ onClose, onSave, saveLabel, disabled }) {
  return (
    <div className="p-6 border-t flex gap-3 bg-gray-50/50">
      <button onClick={onClose} className="flex-1 py-3.5 border border-gray-200 rounded-2xl font-bold text-gray-600 hover:bg-white transition-all">Cancel</button>
      <button onClick={onSave} disabled={disabled} className="flex-[1.5] py-3.5 bg-blue-600 text-white rounded-2xl font-black shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all disabled:opacity-50">{saveLabel}</button>
    </div>
  );
}

function Field({ label, error, children }) {
  return (
    <div className="space-y-2">
      <label className="text-xs font-bold text-gray-600 uppercase tracking-widest ml-1">{label}</label>
      {children}
      {error && <p className="text-[10px] text-red-500 font-bold flex items-center gap-1 ml-1">⚠ {error}</p>}
    </div>
  );
}

const inputClass = (error) => `w-full px-4 py-3.5 border rounded-2xl text-sm font-medium outline-none transition-all ${error ? "border-red-400 bg-red-50/30" : "border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 bg-gray-50/30"}`;