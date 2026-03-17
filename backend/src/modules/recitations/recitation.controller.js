const recitationService = require('./recitation.service');
const { success, error, paginate } = require('../../utils/response.util');
const path = require('path');
const fs = require('fs');

const submitRecitation = async (req, res, next) => {
  try {
    const data = { ...req.body, studentId: req.user.id };
    const rec = await recitationService.submitRecitation(data, req.file);
    return success(res, rec, 'recitation_submitted', 201, req.lang);
  } catch (err) { next(err); }
};

const getAllRecitations = async (req, res, next) => {
  try {
    const { recitations, total, page, limit } = await recitationService.getAllRecitations(req.query, req.user);
    return paginate(res, recitations, total, page, limit, req.lang);
  } catch (err) { next(err); }
};

const getRecitationById = async (req, res, next) => {
  try {
    const rec = await recitationService.getRecitationById(req.params.id);
    return success(res, rec, 'success', 200, req.lang);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, null, req.lang);
    next(err);
  }
};

const gradeRecitation = async (req, res, next) => {
  try {
    const rec = await recitationService.gradeRecitation(req.params.id, req.body, req.user.id);
    return success(res, rec, 'recitation_graded', 200, req.lang);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, null, req.lang);
    next(err);
  }
};

const deleteRecitation = async (req, res, next) => {
  try {
    await recitationService.deleteRecitation(req.params.id);
    return success(res, null, 'recitation_deleted', 200, req.lang);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, null, req.lang);
    next(err);
  }
};

const streamAudio = async (req, res, next) => {
  try {
    const Recitation = require('./recitation.model');
    const rec = await Recitation.findById(req.params.id);
    if (!rec || !rec.audioFile) {
      return error(res, 'audio_not_found', 404, null, req.lang);
    }
    const audioPath = path.resolve(rec.audioFile);
    if (!fs.existsSync(audioPath)) {
      return error(res, 'audio_not_found', 404, null, req.lang);
    }
    res.sendFile(audioPath);
  } catch (err) { next(err); }
};

module.exports = { submitRecitation, getAllRecitations, getRecitationById, gradeRecitation, deleteRecitation, streamAudio };
