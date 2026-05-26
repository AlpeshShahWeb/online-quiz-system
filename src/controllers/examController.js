const db = require('../models');
const examRepository = require('../repositories/examRepository');
const evaluationService = require('../services/evaluationService');
const notificationService = require('../services/notificationService');
const emailService = require('../services/emailService');
const { success } = require('../helpers/responseHelper');
const { asyncHandler } = require('../middleware/errorHandler');
const AppError = require('../utils/AppError');

class ExamController {
  list = asyncHandler(async (req, res) => {
    const filters = { ...req.instituteFilter };
    const { rows, count } = await examRepository.findAll(filters, req.query.page, req.query.limit);
    const subjects = await db.Subject.findAll({ where: req.instituteFilter });

    let resultsByExam = {};
    if (req.user?.role?.name === 'student') {
      const student = req.user.student || await db.Student.findOne({ where: { userId: req.user.id } });
      if (student) {
        const results = await db.Result.findAll({ where: { studentId: student.id } });
        results.forEach(r => { resultsByExam[r.examId] = r; });
      }
    }

    if (req.originalUrl.startsWith('/api/')) return success(res, { exams: rows, total: count, subjects });

    res.render('exams/list', { title: 'Exams', exams: rows, total: count, subjects, resultsByExam });
  });

  show = asyncHandler(async (req, res) => {
    const exam = await examRepository.findById(req.params.id);
    if (!exam) throw new AppError('Exam not found', 404);

    if (req.originalUrl.startsWith('/api/')) return success(res, exam);
    res.render('exams/show', { title: exam.title, exam, userRole: req.user?.role?.name });
  });

  // Render create exam form with subjects list
  createForm = asyncHandler(async (req, res) => {
    const subjects = await db.Subject.findAll({ where: req.instituteFilter });
  const exams = await db.Exam.findAll({ where: req.instituteFilter });
    res.render('exams/create', { title: 'Create Exam', subjects });
  });

  // Create a new exam (POST)
  create = asyncHandler(async (req, res) => {
    // Resolve institute ID: prioritize authenticated user, then any existing institute as fallback
    let instituteId = req.user?.instituteId;
    if (!instituteId) {
      const anyInst = await db.Institute.findOne();
      instituteId = anyInst?.id;
    }
    const exam = await examRepository.create({
      title: req.body.title,
      subjectId: req.body.subjectId,
      durationMinutes: req.body.durationMinutes,
      passingMarks: req.body.passingMarks,
      instituteId,
      createdBy: req.user.id,
    });
    if (req.body.questionIds?.length) {
      await examRepository.addQuestions(exam.id, req.body.questionIds);
    }
    if (req.originalUrl.startsWith('/api/')) return success(res, exam, 'Exam created', 201);
    req.flash?.('success', 'Exam created successfully');
    res.redirect(`/exams/${exam.id}`);
  });


  // Assign exam to students / classes
  assign = asyncHandler(async (req, res) => {
    const { examId, studentIds, classId } = req.body;

    if (classId) {
      const students = await db.Student.findAll({ where: { classId } });
      for (const student of students) {
        await db.ExamAssignment.findOrCreate({
          where: { examId, studentId: student.id },
          defaults: { assignedBy: req.user.id, assignedAt: new Date() },
        });
        const user = await db.User.findByPk(student.userId);
        const exam = await db.Exam.findByPk(examId);
        if (user && exam) {
          await notificationService.notifyExamAssigned(user.id, exam);
          await emailService.sendExamAssignedEmail(user, exam);
        }
      }
    }

    if (studentIds?.length) {
      for (const studentId of studentIds) {
        await db.ExamAssignment.findOrCreate({
          where: { examId, studentId },
          defaults: { assignedBy: req.user.id, assignedAt: new Date() },
        });
      }
    }

    return success(res, null, 'Exam assigned successfully');
  });

  // Show form to edit questions for an existing exam
  editQuestionsForm = asyncHandler(async (req, res) => {
    const exam = await examRepository.findById(req.params.id);
    if (!exam) throw new AppError('Exam not found', 404);

    const instituteWhere = req.instituteFilter?.instituteId ? { instituteId: req.instituteFilter.instituteId } : {};
    const allQuestions = await db.Question.findAll({
      include: [
        {
          model: db.QuestionBank,
          as: 'questionBank',
          where: { ...instituteWhere, subjectId: exam.subjectId },
          required: true,
        },
        { model: db.QuestionOption, as: 'options' },
      ],
      order: [['created_at', 'DESC']],
    });
    const selectedIds = exam.examQuestions.map(eq => eq.questionId);

    res.render('exams/edit-questions', {
      title: `Edit Questions – ${exam.title}`,
      exam,
      allQuestions,
      selectedIds,
    });
  });

  // Update the list of questions linked to the exam
  updateQuestions = asyncHandler(async (req, res) => {
    const examId = req.params.id;
    const newIds = req.body.questionIds ? req.body.questionIds.map(id => parseInt(id, 10)) : [];

    // Get currently linked question IDs
    const existingLinks = await db.ExamQuestion.findAll({
      where: { examId },
      attributes: ['questionId'],
    });
    const existingIds = existingLinks.map(eq => eq.questionId);

    // Remove links not in newIds
    await db.ExamQuestion.destroy({
      where: {
        examId,
        questionId: { [db.Sequelize.Op.notIn]: newIds },
      },
    });

    // Only add question IDs that aren't already linked
    const idsToAdd = newIds.filter(id => !existingIds.includes(id));
    if (idsToAdd.length) {
      await examRepository.addQuestions(examId, idsToAdd);
    }

    req.flash?.('success', 'Exam questions updated successfully');
    res.redirect(`/exams/${examId}`);
  });

  startAttempt = asyncHandler(async (req, res) => {
    const exam = await examRepository.findById(req.params.id);
    if (!exam) throw new AppError('Exam not found', 404);

    let student = req.user.student;
    if (!student) {
      student = await db.Student.findOne({ where: { userId: req.user.id } });
    }
    if (!student) {
      student = await db.Student.create({ userId: req.user.id, instituteId: req.user.instituteId });
    }

    let attempt = await db.ExamAttempt.findOne({
      where: { examId: exam.id, studentId: student.id, status: 'in_progress' },
    });

    if (!attempt) {
      const questionOrder = exam.examQuestions.map((eq) => eq.questionId);
      if (exam.settings?.randomQuestions) {
        for (let i = questionOrder.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [questionOrder[i], questionOrder[j]] = [questionOrder[j], questionOrder[i]];
        }
      }

      attempt = await db.ExamAttempt.create({
        examId: exam.id,
        studentId: student.id,
        startedAt: new Date(),
        status: 'in_progress',
        questionOrder,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
      });

      for (const qId of questionOrder) {
        await db.StudentAnswer.findOrCreate({
          where: { attemptId: attempt.id, questionId: qId },
          defaults: {},
        });
      }
    }

    if (req.originalUrl.startsWith('/api/')) return success(res, { attempt, exam });
    res.render('exams/attempt', { title: exam.title, exam, attempt, settings: exam.settings });
  });

  saveAnswer = asyncHandler(async (req, res) => {
    const { attemptId, questionId, answer } = req.body;
    const studentAnswer = await db.StudentAnswer.findOne({ where: { attemptId, questionId } });
    if (!studentAnswer) throw new AppError('Answer record not found', 404);

    await studentAnswer.update({
      selectedOptionIds: answer.selectedOptionIds,
      textAnswer: answer.textAnswer,
      numericalAnswer: answer.numericalAnswer,
      matchAnswer: answer.matchAnswer,
      codingAnswer: answer.codingAnswer,
      isMarkedForReview: answer.isMarkedForReview || false,
      timeSpentSeconds: answer.timeSpentSeconds || 0,
    });

    return success(res, studentAnswer, 'Answer saved');
  });

  submitAttempt = asyncHandler(async (req, res) => {
    const attempt = await db.ExamAttempt.findByPk(req.params.attemptId);
    if (!attempt) throw new AppError('Attempt not found', 404);

    if (req.body.answers?.length) {
      for (const ans of req.body.answers) {
        await db.StudentAnswer.update(
          {
            selectedOptionIds: ans.selectedOptionIds,
            textAnswer: ans.textAnswer,
            numericalAnswer: ans.numericalAnswer,
            matchAnswer: ans.matchAnswer,
            codingAnswer: ans.codingAnswer,
          },
          { where: { attemptId: attempt.id, questionId: ans.questionId } }
        );
      }
    }

    await attempt.update({
      status: req.body.autoSubmit ? 'auto_submitted' : 'submitted',
      submittedAt: new Date(),
      timeSpentSeconds: req.body.timeSpentSeconds || 0,
      tabSwitchCount: req.body.tabSwitchCount || 0,
    });

    const result = await evaluationService.evaluateAttempt(attempt.id);

    if (req.originalUrl.startsWith('/api/')) return success(res, result, 'Exam submitted');
    res.redirect(`/results/${result.id}`);
  });

  changeStatus = asyncHandler(async (req, res) => {
    const { status } = req.body;
    const validStatuses = ['draft', 'scheduled', 'active', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) throw new AppError('Invalid status', 400);

    const exam = await db.Exam.findByPk(req.params.id);
    if (!exam) throw new AppError('Exam not found', 404);

    await exam.update({ status });
    if (req.originalUrl.startsWith('/api/')) return success(res, exam, `Exam ${status}`);
    res.redirect(`/exams/${exam.id}`);
  });

  resetExam = asyncHandler(async (req, res) => {
    const exam = await db.Exam.findByPk(req.params.id);
    if (!exam) throw new AppError('Exam not found', 404);

    const attempts = await db.ExamAttempt.findAll({ where: { examId: exam.id } });
    const attemptIds = attempts.map(a => a.id);

    if (attemptIds.length) {
      await db.Certificate.destroy({ where: { examId: exam.id } });
      await db.Result.destroy({ where: { attemptId: attemptIds } });
      await db.StudentAnswer.destroy({ where: { attemptId: attemptIds } });
      await db.ExamAttempt.destroy({ where: { id: attemptIds } });
    }
    await db.ExamAssignment.destroy({ where: { examId: exam.id } });

    if (req.originalUrl.startsWith('/api/')) return success(res, null, 'Exam reset');
    res.redirect('/exams');
  });

  tabSwitch = asyncHandler(async (req, res) => {
    const attempt = await db.ExamAttempt.findByPk(req.params.attemptId);
    if (attempt) {
      await attempt.increment('tabSwitchCount');
    }
    return success(res, { count: attempt?.tabSwitchCount });
  });
}

module.exports = new ExamController();
