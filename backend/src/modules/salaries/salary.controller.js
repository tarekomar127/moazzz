const salaryService = require('./salary.service');
const { success, error, paginate } = require('../../utils/response.util');

const getAllSalaries = async (req, res, next) => {
  try {
    const { salaries, total, page, limit } = await salaryService.getAllSalaries(req.query);
    return paginate(res, salaries, total, page, limit, req.lang);
  } catch (err) { next(err); }
};

const createSalary = async (req, res, next) => {
  try {
    const salary = await salaryService.createSalary(req.body);
    return success(res, salary, 'salary_created', 201, req.lang);
  } catch (err) { next(err); }
};

const updateSalary = async (req, res, next) => {
  try {
    const salary = await salaryService.updateSalary(req.params.id, req.body);
    return success(res, salary, 'salary_updated', 200, req.lang);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, null, req.lang);
    next(err);
  }
};

const getTeacherSalaries = async (req, res, next) => {
  try {
    const salaries = await salaryService.getTeacherSalaries(req.params.teacherId);
    return success(res, salaries, 'success', 200, req.lang);
  } catch (err) { next(err); }
};

module.exports = { getAllSalaries, createSalary, updateSalary, getTeacherSalaries };
