const db = require('../models');
const userRepository = require('../repositories/userRepository');
const { success } = require('../helpers/responseHelper');
const { asyncHandler } = require('../middleware/errorHandler');

class InstituteController {
  createTeacher = asyncHandler(async (req, res) => {
    const teacherRole = await db.Role.findOne({ where: { name: 'teacher' } });
    const { firstName, lastName, username, password, email, employeeId, department } = req.body;
    // Map form fields to required User model fields
    const user = await userRepository.create({
      username,
      password,
      firstName,
      lastName,
      email,
      roleId: teacherRole.id,
      instituteId: req.user.instituteId,
    });
    await db.Teacher.create({
      userId: user.id,
      instituteId: req.user.instituteId,
      employeeId,
      department,
    });
    if (req.originalUrl.startsWith('/api/')) return success(res, user, 'Teacher created', 201);
    res.redirect('/institute/teachers');
  });

  showCreateStudent = asyncHandler(async (req, res) => {
    if (req.originalUrl.startsWith('/api/')) return res.status(400).json({ message: 'Invalid endpoint' });
    const classes = await db.Class.findAll({ where: { instituteId: req.user.instituteId } });
    res.render('institute/createStudent', { title: 'Add New Student', classes });
  });

  createStudent = asyncHandler(async (req, res) => {
    const studentRole = await db.Role.findOne({ where: { name: 'student' } });
    const result = await db.sequelize.transaction(async (t) => {
      const user = await db.User.create({ ...req.body, roleId: studentRole.id, instituteId: req.user.instituteId }, { transaction: t });
      await db.Student.create({ userId: user.id, instituteId: req.user.instituteId, classId: req.body.classId, rollNumber: req.body.rollNumber }, { transaction: t });
      return user;
    });
    if (req.originalUrl.startsWith('/api/')) return success(res, result, 'Student created', 201);
    res.redirect('/institute/students');
  });

  showEditStudent = asyncHandler(async (req, res) => {
    const student = await db.Student.findOne({ where: { id: req.params.id, instituteId: req.user.instituteId }, include: [{ model: db.User, as: 'user' }] });
    if (!student) return res.status(404).render('error', { message: 'Student not found' });
    if (req.originalUrl.startsWith('/api/')) return success(res, student);
    const classes = await db.Class.findAll({ where: { instituteId: req.user.instituteId } });
    res.render('institute/editStudent', { title: 'Edit Student', student, classes });
  });

  updateStudent = asyncHandler(async (req, res) => {
    const student = await db.Student.findOne({ where: { id: req.params.id, instituteId: req.user.instituteId } });
    if (!student) return res.status(404).render('error', { message: 'Student not found' });
    const { firstName, lastName, username, password, email, rollNumber, classId } = req.body;
    const userUpdates = { firstName, lastName, username, email };
    if (password) userUpdates.password = password;
    await db.User.update(userUpdates, { where: { id: student.userId } });
    await db.Student.update({ rollNumber, classId }, { where: { id: student.id } });
    if (req.originalUrl.startsWith('/api/')) return success(res, student, 'Student updated', 200);
    res.redirect('/institute/students');
  });

  listClasses = asyncHandler(async (req, res) => {
    const classes = await db.Class.findAll({ where: { instituteId: req.user.instituteId } });
    if (req.originalUrl.startsWith('/api/')) return success(res, classes);
    res.render('institute/classes', { title: 'Classes', classes });
  });

  listStudents = asyncHandler(async (req, res) => {
    const students = await db.Student.findAll({ where: { instituteId: req.user.instituteId }, include: [{ model: db.User, as: 'user' }] });
    if (req.originalUrl.startsWith('/api/')) return success(res, students);
    res.render('institute/students', { title: 'Students', students });
  });

  // List all teachers
  listTeachers = asyncHandler(async (req, res) => {
    const teachers = await db.Teacher.findAll({ where: { instituteId: req.user.instituteId }, include: [{ model: db.User, as: 'user' }] });
    if (req.originalUrl.startsWith('/api/')) return success(res, teachers);
    res.render('institute/teachers', { title: 'Teachers', teachers });
  });
  createClass = asyncHandler(async (req, res) => {
    const cls = await db.Class.create({ ...req.body, instituteId: req.user.instituteId });
    if (req.originalUrl.startsWith('/api/')) return success(res, cls, 'Class created', 201);
    res.redirect('/institute/classes');
  });

  // Render form to create a new teacher
  showCreateTeacher = asyncHandler(async (req, res) => {
    if (req.originalUrl.startsWith('/api/')) return res.status(400).json({ message: 'Invalid endpoint' });
    res.render('institute/createTeacher', { title: 'Add New Teacher' });
  });

  // Render form to create a new class
  showCreateClass = asyncHandler(async (req, res) => {
    if (req.originalUrl.startsWith('/api/')) return res.status(400).json({ message: 'Invalid endpoint' });
    res.render('institute/createClass', { title: 'Add New Class' });
  });

  // Show edit class form
  showEditClass = asyncHandler(async (req, res) => {
    const cls = await db.Class.findOne({ where: { id: req.params.id, instituteId: req.user.instituteId } });
    if (!cls) return res.status(404).render('error', { message: 'Class not found' });
    if (req.originalUrl.startsWith('/api/')) return success(res, cls);
    res.render('institute/editClass', { title: 'Edit Class', cls });
  });

  // Update class details
  updateClass = asyncHandler(async (req, res) => {
    const cls = await db.Class.findOne({ where: { id: req.params.id, instituteId: req.user.instituteId } });
    if (!cls) return res.status(404).render('error', { message: 'Class not found' });
    await db.Class.update(req.body, { where: { id: cls.id } });
    if (req.originalUrl.startsWith('/api/')) return success(res, cls, 'Class updated', 200);
    res.redirect('/institute/classes');
  });

  listSubjects = asyncHandler(async (req, res) => {
    const subjects = await db.Subject.findAll({ where: { instituteId: req.user.instituteId } });
    if (req.originalUrl.startsWith('/api/')) return success(res, subjects);
    res.render('institute/subjects', { title: 'Subjects', subjects });
  });

  // Render form to create a new subject
  showCreateForm = asyncHandler(async (req, res) => {
    if (req.originalUrl.startsWith('/api/')) return res.status(400).json({ message: 'Invalid endpoint' });
    res.render('institute/createSubject', { title: 'Add New Subject' });
  });
  // Show edit teacher form
  showEditTeacher = asyncHandler(async (req, res) => {
    const teacher = await db.Teacher.findOne({ where: { id: req.params.id, instituteId: req.user.instituteId }, include: [{ model: db.User, as: 'user' }] });
    if (!teacher) return res.status(404).render('error', { message: 'Teacher not found' });
    if (req.originalUrl.startsWith('/api/')) return success(res, teacher);
    res.render('institute/editTeacher', { title: 'Edit Teacher', teacher });
  });
  // Update teacher
  updateTeacher = asyncHandler(async (req, res) => {
    const teacher = await db.Teacher.findOne({ where: { id: req.params.id, instituteId: req.user.instituteId } });
    if (!teacher) return res.status(404).render('error', { message: 'Teacher not found' });
    const { firstName, lastName, username, password, email, employeeId, department } = req.body;
    const userUpdates = { firstName, lastName, username, email };
    if (password) userUpdates.password = password;
    await db.User.update(userUpdates, { where: { id: teacher.userId } });
    await db.Teacher.update({ employeeId, department }, { where: { id: teacher.id } });
    if (req.originalUrl.startsWith('/api/')) return success(res, teacher, 'Teacher updated', 200);
    res.redirect('/institute/teachers');
  });

  // Show edit subject form
  showEditSubject = asyncHandler(async (req, res) => {
    const subject = await db.Subject.findOne({ where: { id: req.params.id, instituteId: req.user.instituteId } });
    if (!subject) return res.status(404).render('error', { message: 'Subject not found' });
    if (req.originalUrl.startsWith('/api/')) return success(res, subject);
    res.render('institute/editSubject', { title: 'Edit Subject', subject });
  });

  // Update subject
  updateSubject = asyncHandler(async (req, res) => {
    const subject = await db.Subject.findOne({ where: { id: req.params.id, instituteId: req.user.instituteId } });
    if (!subject) return res.status(404).render('error', { message: 'Subject not found' });
    await db.Subject.update(req.body, { where: { id: subject.id } });
    if (req.originalUrl.startsWith('/api/')) return success(res, subject, 'Subject updated', 200);
    res.redirect('/institute/subjects');
  });


  createSubject = asyncHandler(async (req, res) => {
    const subject = await db.Subject.create({ ...req.body, instituteId: req.user.instituteId });
    if (req.originalUrl.startsWith('/api/')) return success(res, subject, 'Subject created', 201);
    res.redirect('/institute/subjects');
  });
}

module.exports = new InstituteController();
