const { Op } = require('sequelize');
const db = require('../models');

class DashboardService {
  async getStats(instituteId = null) {
    const where = instituteId ? { instituteId } : {};

    const [students, teachers, exams, questions, activeExams, completedExams] = await Promise.all([
      db.Student.count({ where: { ...where, isActive: true } }),
      db.Teacher.count({ where: { ...where, isActive: true } }),
      db.Exam.count({ where }),
      db.Question.count({
        include: [{ model: db.QuestionBank, as: 'questionBank', where: instituteId ? { instituteId } : {}, required: !!instituteId }],
      }),
      db.Exam.count({ where: { ...where, status: 'active' } }),
      db.Exam.count({ where: { ...where, status: 'completed' } }),
    ]);

    return { students, teachers, exams, questions, activeExams, completedExams };
  }

  async getDailyAttempts(instituteId = null, days = 7) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const where = {
      [Op.and]: [
        db.sequelize.where(db.sequelize.col('ExamAttempt.created_at'), Op.gte, startDate),
      ],
    };

    if (instituteId) {
      const exams = await db.Exam.findAll({ where: { instituteId }, attributes: ['id'] });
      where[Op.and].push({ examId: { [Op.in]: exams.map((e) => e.id) } });
    }

    const attempts = await db.ExamAttempt.findAll({
      where,
      attributes: [
        [db.sequelize.fn('DATE', db.sequelize.col('ExamAttempt.created_at')), 'date'],
        [db.sequelize.fn('COUNT', db.sequelize.col('ExamAttempt.id')), 'count'],
      ],
      group: [db.sequelize.fn('DATE', db.sequelize.col('ExamAttempt.created_at'))],
      order: [[db.sequelize.fn('DATE', db.sequelize.col('ExamAttempt.created_at')), 'ASC']],
      raw: true,
    });

    return attempts;
  }

  async getSubjectPerformance(instituteId) {
    const results = await db.Result.findAll({
      include: [
        { model: db.Exam, as: 'exam', where: instituteId ? { instituteId } : {}, include: [{ model: db.Subject, as: 'subject' }] },
      ],
      attributes: [
        [db.sequelize.fn('AVG', db.sequelize.col('percentage')), 'avgPercentage'],
      ],
      group: ['exam.subject.id', 'exam.subject.name'],
      raw: true,
    });
    return results;
  }
}

module.exports = new DashboardService();
