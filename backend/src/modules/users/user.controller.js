const userService = require('./user.service');
const { success, error, paginate } = require('../../utils/response.util');

const getAllUsers = async (req, res, next) => {
  try {
    const { users, total, page, limit } = await userService.getAllUsers(req.query);
    return paginate(res, users, total, page, limit, req.lang);
  } catch (err) { next(err); }
};

const getUserById = async (req, res, next) => {
  try {
    const user = await userService.getUserById(req.params.id);
    return success(res, user, 'success', 200, req.lang);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, null, req.lang);
    next(err);
  }
};

const createUser = async (req, res, next) => {
  try {
    const user = await userService.createUser(req.body);
    return success(res, user, 'user_created', 201, req.lang);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, null, req.lang);
    next(err);
  }
};

const updateUser = async (req, res, next) => {
  try {
    // Prevent password update via this route
    delete req.body.password;
    const user = await userService.updateUser(req.params.id, req.body);
    return success(res, user, 'user_updated', 200, req.lang);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, null, req.lang);
    next(err);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    await userService.deleteUser(req.params.id);
    return success(res, null, 'user_deleted', 200, req.lang);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, null, req.lang);
    next(err);
  }
};

const getUserStats = async (req, res, next) => {
  try {
    const stats = await userService.getUserStats(req.params.id);
    return success(res, stats, 'success', 200, req.lang);
  } catch (err) { next(err); }
};

module.exports = { getAllUsers, getUserById, createUser, updateUser, deleteUser, getUserStats };
