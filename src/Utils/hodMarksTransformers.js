const formatDateTime = (isoString) => {
  if (!isoString) return null;
  const date = new Date(isoString);
  return date.toLocaleString('en-IN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).replace(',', '');
};

const formatComponentType = (type) => {
  const typeMap = {
    'ASSIGNMENT': 'Assignment',
    'QUIZ': 'Quiz',
    'EXAM': 'Exam',
    'PRACTICAL': 'Practical'
  };
  return typeMap[type] || 'Assignment';
};

export const transformSubmissionData = (backendData) => {
  return {
    id: `sub-${backendData.submissionId}`,
    facultyId: `F${backendData.facultyId}`,
    year: backendData.year,
    classLabel: backendData.className,
    division: backendData.division,
    subjectId: `CS${backendData.subjectId}`,
    subjectName: backendData.subjectName,
    sem: `Sem ${backendData.semester}`,
    status: backendData.status,
    submittedAt: formatDateTime(backendData.submittedAt),
    studentCount: backendData.studentCount,
    returnNote: backendData.returnNote || '',
    components: [],
    students: []
  };
};

export const transformDetailedSubmission = (backendData) => {
  const { submission, components, marks } = backendData;
  
  const studentMarksMap = {};
  marks.forEach(mark => {
    if (!studentMarksMap[mark.studentId]) {
      studentMarksMap[mark.studentId] = {
        id: mark.studentId,
        name: mark.studentName,
        rollNo: mark.rollNo,
        marks: {}
      };
    }
    studentMarksMap[mark.studentId].marks[`c${mark.componentId}`] = mark.marksObtained;
  });

  return {
    id: `sub-${submission.submissionId}`,
    facultyId: `F${submission.facultyId}`,
    year: submission.year,
    classLabel: submission.className,
    division: submission.division,
    subjectId: `CS${submission.subjectId}`,
    subjectName: submission.subjectName,
    sem: `Sem ${submission.semester}`,
    status: submission.status,
    submittedAt: formatDateTime(submission.submittedAt),
    studentCount: Object.keys(studentMarksMap).length,
    returnNote: submission.returnNote || '',
    components: components.map(c => ({
      id: `c${c.componentId}`,
      name: c.componentName,
      type: formatComponentType(c.componentType),
      maxMarks: c.maxMarks
    })),
    students: Object.values(studentMarksMap)
  };
};

export const generateFacultyList = (submissions) => {
  const facultyMap = new Map();
  const colors = [
    'bg-violet-100 text-violet-700',
    'bg-sky-100 text-sky-700',
    'bg-rose-100 text-rose-700',
    'bg-amber-100 text-amber-700',
    'bg-emerald-100 text-emerald-700',
    'bg-indigo-100 text-indigo-700'
  ];

  submissions.forEach(sub => {
    if (!facultyMap.has(sub.facultyId)) {
      const initials = sub.facultyName
        .split(' ')
        .filter(word => word.length > 0)
        .map(word => word[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);

      facultyMap.set(sub.facultyId, {
        id: `F${sub.facultyId}`,
        name: sub.facultyName,
        initials: initials,
        color: colors[facultyMap.size % colors.length]
      });
    }
  });

  return Array.from(facultyMap.values());
};
