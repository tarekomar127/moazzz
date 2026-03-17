const Salary = require('./salary.model');
const { getPagination } = require('../../utils/pagination.util');

const getAllSalaries = async (query) => {
  const { page, limit, skip } = getPagination(query);
  const filter = {};
  if (query.teacherId) filter.teacherId = query.teacherId;
  if (query.status) filter.status = query.status;
  if (query.month) filter.month = query.month;
  const [salaries, total] = await Promise.all([
    Salary.find(filter).populate('teacherId', 'name nameAr email').skip(skip).limit(limit).sort({ month: -1 }),
    Salary.countDocuments(filter),
  ]);
  return { salaries, total, page, limit };
};

const createSalary = async (data) => Salary.create(data);

const updateSalary = async (id, data) => {
  if (data.status === 'paid' && !data.paidAt) data.paidAt = new Date();
  const salary = await Salary.findByIdAndUpdate(id, data, { new: true });
  if (!salary) {
    const err = new Error('salary_not_found');
    err.statusCode = 404;
    throw err;
  }
  return salary;
};

const getTeacherSalaries = async (teacherId) => {
  return Salary.find({ teacherId }).sort({ month: -1 });
};

module.exports = { getAllSalaries, createSalary, updateSalary, getTeacherSalaries };
