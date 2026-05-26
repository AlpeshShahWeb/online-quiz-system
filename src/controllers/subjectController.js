const db = require('../models');
const { asyncHandler } = require('../middleware/errorHandler');
const { validationResult } = require('express-validator');
const { success } = require('../helpers/responseHelper');

class SubjectController {
  // List all subjects (GET /subjects)
  list = asyncHandler(async (req, res) => {
    const subjects = await db.Subject.findAll({ where: req.instituteFilter });
    res.render('subjects/list', { title: 'Subjects', subjects });
  });

  // Show form to create a new subject
  createForm = asyncHandler(async (req, res) => {
    res.render('subjects/create', { title: 'Add New Subject' });
  });

  // Handle subject creation (POST /subjects)
  create = asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { name, code, description } = req.body;
    const instituteId = req.user?.instituteId ?? (await db.Institute.findOne()).id;

    await db.Subject.create({ name, code, description, instituteId });
    req.flash?.('success', 'Subject added successfully');
    res.redirect('/subjects');
  });
}

module.exports = new SubjectController();
