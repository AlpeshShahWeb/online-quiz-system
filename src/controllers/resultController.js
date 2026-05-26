const db = require('../models');
const { Op } = require('sequelize');
const evaluationService = require('../services/evaluationService');
const certificateService = require('../services/certificateService');
const reportService = require('../services/reportService');
const { success } = require('../helpers/responseHelper');
const { asyncHandler } = require('../middleware/errorHandler');
const AppError = require('../utils/AppError');

class ResultController {
  show = asyncHandler(async (req, res) => {
    const result = await db.Result.findByPk(req.params.id, {
      include: [
        { model: db.Exam, as: 'exam', include: [{ model: db.Subject, as: 'subject' }] },
        { model: db.Student, as: 'student', include: [{ model: db.User, as: 'user' }] },
        { model: db.ExamAttempt, as: 'attempt', include: [{ model: db.StudentAnswer, as: 'answers', include: [{ model: db.Question, as: 'question' }] }] },
      ],
    });
    if (!result) throw new AppError('Result not found', 404);

    if (parseFloat(result.totalMarks) === 0 && result.attempt?.answers?.length) {
      const totalMarks = result.attempt.answers.reduce((sum, a) => sum + (parseFloat(a.question?.marks) || 0), 0);
      if (totalMarks > 0) {
        const { calculatePercentage, calculateGrade } = require('../helpers/gradeHelper');
        const percentage = calculatePercentage(parseFloat(result.obtainedMarks), totalMarks);
        const grade = calculateGrade(percentage);
        await result.update({ totalMarks, percentage, grade });
        result.totalMarks = totalMarks;
        result.percentage = percentage;
        result.grade = grade;
      }
    }

    if (req.originalUrl.startsWith('/api/')) return success(res, result);
    res.render('results/show', { title: 'Exam Result', result });
  });

  publish = asyncHandler(async (req, res) => {
    const result = await evaluationService.publishResult(req.params.id);
    return success(res, result, 'Result published');
  });

  evaluateSubjective = asyncHandler(async (req, res) => {
    const { answerId, marksAwarded, remarks } = req.body;
    const answer = await db.StudentAnswer.findByPk(answerId);
    if (!answer) throw new AppError('Answer not found', 404);

    await answer.update({
      marksAwarded,
      evaluatorRemarks: remarks,
      isEvaluated: true,
      isCorrect: marksAwarded > 0,
    });

    await evaluationService.evaluateAttempt(answer.attemptId);
    return success(res, null, 'Answer evaluated');
  });

  downloadCertificate = asyncHandler(async (req, res) => {
    const certificate = await certificateService.generateCertificate(req.params.resultId);
    res.download(`.${certificate.filePath}`);
  });

  verifyCertificate = asyncHandler(async (req, res) => {
    const certificate = await certificateService.verifyCertificate(req.params.code);
    if (!certificate) throw new AppError('Invalid certificate', 404);
    res.render('certificates/verify', { title: 'Certificate Verification', certificate });
  });

  studentReport = asyncHandler(async (req, res) => {
    const report = await reportService.getStudentReport(req.params.studentId);
    if (req.originalUrl.startsWith('/api/')) return success(res, report);
    res.render('reports/student', { title: 'Student Report', report });
  });

  examReport = asyncHandler(async (req, res) => {
    const stats = await reportService.getExamStatistics(req.params.examId);
    return success(res, stats);
  });

  progress = asyncHandler(async (req, res) => {
    const student = req.user.student || await db.Student.findOne({ where: { userId: req.user.id } });
    if (!student) throw new AppError('Student profile not found', 404);

    const results = await db.Result.findAll({
      where: { studentId: student.id },
      include: [
        { model: db.Exam, as: 'exam', include: [{ model: db.Subject, as: 'subject' }] },
      ],
      order: [['created_at', 'DESC']],
    });

    const totalExams = results.length;
    const passed = results.filter(r => r.isPassed).length;
    const avgPercentage = totalExams > 0
      ? (results.reduce((s, r) => s + parseFloat(r.percentage || 0), 0) / totalExams).toFixed(1)
      : 0;

    const subjectData = {};
    results.forEach(r => {
      const name = r.exam?.subject?.name || 'Unknown';
      if (!subjectData[name]) subjectData[name] = { total: 0, sum: 0 };
      subjectData[name].total++;
      subjectData[name].sum += parseFloat(r.percentage || 0);
    });
    const subjectPerformance = Object.entries(subjectData).map(([subject, d]) => ({
      subject,
      avg: (d.sum / d.total).toFixed(1),
      count: d.total,
    }));

    if (req.originalUrl.startsWith('/api/')) return success(res, { totalExams, passed, avgPercentage, subjectPerformance });
    res.render('results/progress', {
      title: 'My Progress',
      results,
      totalExams,
      passed,
      failed: totalExams - passed,
      avgPercentage,
      subjectPerformance,
    });
  });

  reportsDashboard = asyncHandler(async (req, res) => {
    const instituteId = req.user.instituteId;
    const [exams, results] = await Promise.all([
      db.Exam.findAll({
        where: instituteId ? { instituteId } : {},
        include: [{ model: db.Subject, as: 'subject' }],
        order: [['created_at', 'DESC']],
      }),
      db.Result.findAll({
        include: [{
          model: db.Exam, as: 'exam',
          where: instituteId ? { instituteId } : {},
        }],
      }),
    ]);

    const totalExams = exams.length;
    const totalResults = results.length;
    const passed = results.filter(r => r.isPassed).length;
    const avgPercentage = totalResults > 0
      ? (results.reduce((s, r) => s + parseFloat(r.percentage || 0), 0) / totalResults).toFixed(1)
      : 0;

    const examStats = exams.map(e => {
      const examResults = results.filter(r => r.examId === e.id);
      const avg = examResults.length
        ? (examResults.reduce((s, r) => s + parseFloat(r.percentage || 0), 0) / examResults.length).toFixed(1)
        : 0;
      return { exam: e, total: examResults.length, avg, passed: examResults.filter(r => r.isPassed).length };
    });

    if (req.originalUrl.startsWith('/api/')) return success(res, { totalExams, totalResults, passed, avgPercentage, examStats });
    res.render('reports/dashboard', {
      title: 'Reports',
      totalExams, totalResults, passed, avgPercentage, examStats,
    });
  });

  listByStudent = asyncHandler(async (req, res) => {
    const student = req.user.student || await db.Student.findOne({ where: { userId: req.user.id } });
    if (!student) throw new AppError('Student profile not found', 404);

    const results = await db.Result.findAll({
      where: { studentId: student.id },
      include: [
        { model: db.Exam, as: 'exam', include: [{ model: db.Subject, as: 'subject' }] },
      ],
      order: [['created_at', 'DESC']],
    });

    if (req.originalUrl.startsWith('/api/')) return success(res, results);
    res.render('results/list', { title: 'My Results', results });
  });
}

module.exports = new ResultController();
