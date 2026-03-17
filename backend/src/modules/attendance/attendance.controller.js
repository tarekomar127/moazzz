const attendanceService = require('./attendance.service');
const { success, error, paginate } = require('../../utils/response.util');

const recordAttendance = async (req, res, next) => {
  try {
    // Accept single record or array
    const records = Array.isArray(req.body) ? req.body : [req.body];
    const result = await attendanceService.recordAttendance(records, req.user.id);
    return success(res, result, 'attendance_recorded', 201, req.lang);
  } catch (err) { next(err); }
};

const getAllAttendance = async (req, res, next) => {
  try {
    const { records, total, page, limit } = await attendanceService.getAllAttendance(req.query, req.user);
    return paginate(res, records, total, page, limit, req.lang);
  } catch (err) { next(err); }
};

const getStudentAttendance = async (req, res, next) => {
  try {
    const records = await attendanceService.getStudentAttendance(req.params.studentId);
    return success(res, records, 'success', 200, req.lang);
  } catch (err) { next(err); }
};

const updateAttendance = async (req, res, next) => {
  try {
    const att = await attendanceService.updateAttendance(req.params.id, req.body);
    return success(res, att, 'attendance_updated', 200, req.lang);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, null, req.lang);
    next(err);
  }
};

module.exports = { recordAttendance, getAllAttendance, getStudentAttendance, updateAttendance };
