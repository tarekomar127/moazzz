const analyticsService = require('./analytics.service');
const { success } = require('../../utils/response.util');

const getAdminDashboard = async (req, res, next) => {
  try {
    const data = await analyticsService.getAdminDashboard();
    return success(res, data, 'success', 200, req.lang);
  } catch (err) { next(err); }
};

const getLeaderboard = async (req, res, next) => {
  try {
    const data = await analyticsService.getLeaderboard();
    return success(res, data, 'success', 200, req.lang);
  } catch (err) { next(err); }
};

const getStudentAnalytics = async (req, res, next) => {
  try {
    const data = await analyticsService.getStudentAnalytics(req.query);
    return success(res, data, 'success', 200, req.lang);
  } catch (err) { next(err); }
};

const getAttendanceAnalytics = async (req, res, next) => {
  try {
    const data = await analyticsService.getAttendanceAnalytics(req.query);
    return success(res, data, 'success', 200, req.lang);
  } catch (err) { next(err); }
};

const getPaymentAnalytics = async (req, res, next) => {
  try {
    const data = await analyticsService.getPaymentAnalytics();
    return success(res, data, 'success', 200, req.lang);
  } catch (err) { next(err); }
};

module.exports = {
  getAdminDashboard, getLeaderboard, getStudentAnalytics,
  getAttendanceAnalytics, getPaymentAnalytics,
};
