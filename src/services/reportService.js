const ExcelJS = require('exceljs');
const db = require('../models');

class ReportService {
  async getStudentReport(studentId) {
    return db.Result.findAll({
      where: { studentId },
      include: [
        { model: db.Exam, as: 'exam', include: [{ model: db.Subject, as: 'subject' }] },
      ],
      order: [['createdAt', 'DESC']],
    });
  }

  async getExamStatistics(examId) {
    const results = await db.Result.findAll({ where: { examId } });
    const total = results.length;
    if (!total) return { total: 0, avgScore: 0, passRate: 0, highest: 0, lowest: 0 };

    const scores = results.map((r) => parseFloat(r.obtainedMarks));
    const passed = results.filter((r) => r.isPassed).length;

    return {
      total,
      avgScore: Math.round(scores.reduce((a, b) => a + b, 0) / total * 100) / 100,
      passRate: Math.round((passed / total) * 10000) / 100,
      highest: Math.max(...scores),
      lowest: Math.min(...scores),
    };
  }

  async exportToExcel(data, columns, sheetName = 'Report') {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet(sheetName);
    sheet.columns = columns;
    sheet.addRows(data);
    sheet.getRow(1).font = { bold: true };
    return workbook;
  }

  async getInstituteReport(instituteId) {
    const [students, teachers, exams, results] = await Promise.all([
      db.Student.count({ where: { instituteId } }),
      db.Teacher.count({ where: { instituteId } }),
      db.Exam.count({ where: { instituteId } }),
      db.Result.findAll({
        include: [{ model: db.Exam, as: 'exam', where: { instituteId } }],
      }),
    ]);

    const avgPerformance = results.length
      ? results.reduce((sum, r) => sum + parseFloat(r.percentage), 0) / results.length
      : 0;

    return { students, teachers, exams, totalResults: results.length, avgPerformance: Math.round(avgPerformance * 100) / 100 };
  }
}

module.exports = new ReportService();
