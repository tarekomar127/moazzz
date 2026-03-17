const User = require('../users/user.model');
const Course = require('../courses/course.model');
const Recitation = require('../recitations/recitation.model');
const Attendance = require('../attendance/attendance.model');
const Payment = require('../payments/payment.model');
const Salary = require('../salaries/salary.model');

const getAdminDashboard = async () => {
  const [
    totalStudents, totalTeachers, totalCourses, activeCourses,
    pendingPayments, paidPayments, pendingRecitations, recentPayments,
  ] = await Promise.all([
    User.countDocuments({ role: 'student', isActive: true }),
    User.countDocuments({ role: 'teacher', isActive: true }),
    Course.countDocuments(),
    Course.countDocuments({ isActive: true }),
    Payment.countDocuments({ status: 'pending' }),
    Payment.aggregate([{ $match: { status: 'paid' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
    Recitation.countDocuments({ status: 'pending' }),
    Payment.find({ status: 'paid' }).populate('studentId', 'name').sort({ paymentDate: -1 }).limit(5),
  ]);

  // Attendance rate last 30 days
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const [totalAttendance, presentAttendance] = await Promise.all([
    Attendance.countDocuments({ date: { $gte: thirtyDaysAgo } }),
    Attendance.countDocuments({ date: { $gte: thirtyDaysAgo }, status: 'present' }),
  ]);

  return {
    totalStudents,
    totalTeachers,
    totalCourses,
    activeCourses,
    pendingPayments,
    totalRevenue: paidPayments[0]?.total || 0,
    pendingRecitations,
    attendanceRate: totalAttendance ? Math.round((presentAttendance / totalAttendance) * 100) : 0,
    recentPayments,
  };
};

const getLeaderboard = async () => {
  return User.find({ role: 'student', isActive: true })
    .select('name nameAr points badge avatar')
    .sort({ points: -1 })
    .limit(10);
};

const getStudentAnalytics = async (query) => {
  const filter = {};
  if (query.courseId) filter.courseId = query.courseId;

  const students = await User.find({ role: 'student', isActive: true }).select('name nameAr email points badge');
  const results = await Promise.all(students.map(async (student) => {
    const [recitations, attendance] = await Promise.all([
      Recitation.find({ studentId: student._id }),
      Attendance.find({ studentId: student._id, ...filter }),
    ]);
    const gradedRecs = recitations.filter(r => r.grade !== undefined);
    const avgGrade = gradedRecs.length ? gradedRecs.reduce((s, r) => s + r.grade, 0) / gradedRecs.length : 0;
    const presentCount = attendance.filter(a => a.status === 'present').length;
    return {
      student: { id: student._id, name: student.name, nameAr: student.nameAr, email: student.email },
      points: student.points,
      badge: student.badge,
      totalRecitations: recitations.length,
      averageGrade: Math.round(avgGrade * 10) / 10,
      attendanceRate: attendance.length ? Math.round((presentCount / attendance.length) * 100) : 0,
    };
  }));
  return results;
};

const getAttendanceAnalytics = async (query) => {
  const filter = {};
  if (query.courseId) filter.courseId = query.courseId;
  // Last 30 days by default
  const days = parseInt(query.days) || 30;
  filter.date = { $gte: new Date(Date.now() - days * 24 * 60 * 60 * 1000) };

  const stats = await Attendance.aggregate([
    { $match: filter },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const byDay = await Attendance.aggregate([
    { $match: filter },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
        present: { $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] } },
        absent: { $sum: { $cond: [{ $eq: ['$status', 'absent'] }, 1, 0] } },
        late: { $sum: { $cond: [{ $eq: ['$status', 'late'] }, 1, 0] } },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  return { stats, byDay };
};

const getPaymentAnalytics = async () => {
  const byStatus = await Payment.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 }, total: { $sum: '$amount' } } },
  ]);
  const byMonth = await Payment.aggregate([
    { $match: { status: 'paid' } },
    { $group: { _id: '$month', total: { $sum: '$amount' } } },
    { $sort: { _id: 1 } },
    { $limit: 12 },
  ]);
  return { byStatus, byMonth };
};

module.exports = {
  getAdminDashboard, getLeaderboard, getStudentAnalytics,
  getAttendanceAnalytics, getPaymentAnalytics,
};
