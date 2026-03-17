const homeworkService = require('./homework.service');
const { success, error, paginate } = require('../../utils/response.util');

const getAllHomework = async (req, res, next) => {
  try {
    const { homeworks, total, page, limit } = await homeworkService.getAllHomework(req.query, req.user);
    return paginate(res, homeworks, total, page, limit, req.lang);
  } catch (err) { next(err); }
};

const getHomeworkById = async (req, res, next) => {
  try {
    const hw = await homeworkService.getHomeworkById(req.params.id);
    return success(res, hw, 'success', 200, req.lang);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, null, req.lang);
    next(err);
  }
};

const createHomework = async (req, res, next) => {
  try {
    req.body.teacherId = req.user.id;
    const hw = await homeworkService.createHomework(req.body);
    return success(res, hw, 'homework_created', 201, req.lang);
  } catch (err) { next(err); }
};

const updateHomework = async (req, res, next) => {
  try {
    const hw = await homeworkService.updateHomework(req.params.id, req.body);
    return success(res, hw, 'homework_updated', 200, req.lang);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, null, req.lang);
    next(err);
  }
};

const deleteHomework = async (req, res, next) => {
  try {
    await homeworkService.deleteHomework(req.params.id);
    return success(res, null, 'homework_deleted', 200, req.lang);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, null, req.lang);
    next(err);
  }
};

const submitHomework = async (req, res, next) => {
  try {
    const hw = await homeworkService.submitHomework(req.params.id, req.user.id);
    return success(res, hw, 'homework_submitted', 200, req.lang);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, null, req.lang);
    next(err);
  }
};

const gradeHomework = async (req, res, next) => {
  try {
    const hw = await homeworkService.gradeHomework(req.params.id, req.params.studentId, req.body);
    return success(res, hw, 'homework_graded', 200, req.lang);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, null, req.lang);
    next(err);
  }
};

module.exports = {
  getAllHomework, getHomeworkById, createHomework, updateHomework,
  deleteHomework, submitHomework, gradeHomework,
};
