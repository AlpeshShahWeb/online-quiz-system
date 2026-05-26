const questionRepository = require('../repositories/questionRepository');
const ExcelJS = require('exceljs');
const csv = require('csv-parser');
const fs = require('fs');
const db = require('../models');
const { success } = require('../helpers/responseHelper');
const { asyncHandler } = require('../middleware/errorHandler');
const AppError = require('../utils/AppError');

class QuestionController {
  listBanks = asyncHandler(async (req, res) => {
    const banks = await db.QuestionBank.findAll({
      where: req.instituteFilter,
      include: [
        { model: db.Subject, as: 'subject' },
        { model: db.Question, as: 'questions', attributes: [] },
      ],
      attributes: {
        include: [[db.Sequelize.fn('COUNT', db.Sequelize.col('questions.id')), 'questionCount']],
      },
      group: ['QuestionBank.id', 'subject.id'],
    });
    if (req.originalUrl.startsWith('/api/')) return success(res, banks);
    res.render('questions/banks', { title: 'Question Banks', banks });
  });

  showCreateBank = asyncHandler(async (req, res) => {
    if (req.originalUrl.startsWith('/api/')) return res.status(400).json({ message: 'Invalid endpoint' });
    const subjects = await db.Subject.findAll({ where: req.instituteFilter });
    res.render('questions/createBank', { title: 'Create Question Bank', subjects });
  });

  createBank = asyncHandler(async (req, res) => {
    const bank = await db.QuestionBank.create({ ...req.body, createdBy: req.user.id, instituteId: req.user.instituteId });
    if (req.originalUrl.startsWith('/api/')) return success(res, bank, 'Question bank created', 201);
    res.redirect('/questions/banks');
  });

  listQuestions = asyncHandler(async (req, res) => {
    const questions = await questionRepository.findByBank(req.params.bankId);
    if (req.originalUrl.startsWith('/api/')) return success(res, questions);
    res.render('questions/list', { title: 'Questions', questions, bankId: req.params.bankId });
  });

  showCreateForm = asyncHandler(async (req, res) => {
    if (req.originalUrl.startsWith('/api/')) return res.status(400).json({ message: 'Invalid endpoint' });
    const banks = await db.QuestionBank.findAll({ where: req.instituteFilter });
    const subjects = await db.Subject.findAll({ where: req.instituteFilter });
    const selectedBankId = req.query.bankId || null;
    res.render('questions/create', { title: 'Create Question', banks, subjects, selectedBankId });
  });

  create = asyncHandler(async (req, res) => {
    const { subjectId, correctOption, option_A, option_B, option_C, option_D, ...rest } = req.body;
    const labels = ['A','B','C','D'];
    const opts = labels.map((letter) => {
      const text = req.body[`option_${letter}`];
      return text ? { optionText: text, isCorrect: correctOption === letter } : null;
    }).filter(Boolean);
    const questionData = {
      ...rest,
      subjectId: subjectId || null,
      createdBy: req.user.id,
    };
    const question = await questionRepository.create(questionData, opts);
    if (req.originalUrl.startsWith('/api/')) return success(res, question, 'Question created', 201);
    res.redirect(`/questions/banks/${questionData.questionBankId}`);
  });

  bulkUpload = asyncHandler(async (req, res) => {
    if (!req.file) throw new AppError('File is required', 400);

    const questions = [];
    const ext = req.file.originalname.split('.').pop().toLowerCase();

    if (ext === 'csv') {
      await new Promise((resolve, reject) => {
        fs.createReadStream(req.file.path)
          .pipe(csv())
          .on('data', (row) => questions.push(row))
          .on('end', resolve)
          .on('error', reject);
      });
    } else if (ext === 'xlsx' || ext === 'xls') {
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.readFile(req.file.path);
      const sheet = workbook.worksheets[0];
      sheet.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return;
        questions.push({
          questionText: row.getCell(1).value,
          questionType: row.getCell(2).value || 'mcq',
          difficulty: row.getCell(3).value || 'medium',
          marks: row.getCell(4).value || 1,
          optionA: row.getCell(5).value,
          optionB: row.getCell(6).value,
          optionC: row.getCell(7).value,
          optionD: row.getCell(8).value,
          correctOption: row.getCell(9).value,
        });
      });
    }

    let imported = 0;
    for (const q of questions) {
      const question = await db.Question.create({
        questionBankId: req.body.questionBankId,
        questionText: q.questionText || q.question_text,
        questionType: q.questionType || q.question_type || 'mcq',
        difficulty: q.difficulty || 'medium',
        marks: q.marks || 1,
        createdBy: req.user.id,
      });

      const options = ['A', 'B', 'C', 'D'].map((letter) => ({
        optionText: q[`option${letter}`] || q[`option_${letter.toLowerCase()}`],
        isCorrect: (q.correctOption || q.correct_option || '').toUpperCase() === letter,
      })).filter((o) => o.optionText);

      if (options.length) {
        await db.QuestionOption.bulkCreate(
          options.map((o, i) => ({ ...o, questionId: question.id, sortOrder: i }))
        );
      }
      imported++;
    }

    fs.unlinkSync(req.file.path);
    return success(res, { imported }, `${imported} questions imported`);
  });

  show = asyncHandler(async (req, res) => {
    const question = await questionRepository.findById(req.params.id);
    if (!question) throw new AppError('Question not found', 404);
    if (req.originalUrl.startsWith('/api/')) return success(res, question);
    res.render('questions/show', { title: 'Question Details', question });
  });

  showEditForm = asyncHandler(async (req, res) => {
    if (req.originalUrl.startsWith('/api/')) return res.status(400).json({ message: 'Invalid endpoint' });
    const question = await questionRepository.findById(req.params.id);
    if (!question) throw new AppError('Question not found', 404);
    const banks = await db.QuestionBank.findAll({ where: req.instituteFilter });
    const subjects = await db.Subject.findAll({ where: req.instituteFilter });
    res.render('questions/edit', { title: 'Edit Question', question, banks, subjects });
  });

  update = asyncHandler(async (req, res) => {
    const { subjectId, correctOption, option_A, option_B, option_C, option_D, ...rest } = req.body;
    const labels = ['A','B','C','D'];
    const opts = labels.map((letter) => {
      const text = req.body[`option_${letter}`];
      return text ? { optionText: text, isCorrect: correctOption === letter } : null;
    }).filter(Boolean);
    const questionData = {
      ...rest,
      subjectId: subjectId || null,
    };
    const question = await questionRepository.update(req.params.id, questionData, opts);
    if (req.originalUrl.startsWith('/api/')) return success(res, question, 'Question updated');
    res.redirect(`/questions/banks/${question.questionBankId}`);
  });

  delete = asyncHandler(async (req, res) => {
    const question = await db.Question.findByPk(req.params.id, { attributes: ['questionBankId'] });
    const bankId = question ? question.questionBankId : null;
    await questionRepository.delete(req.params.id);
    if (req.originalUrl.startsWith('/api/')) return success(res, null, 'Question deleted');
    res.redirect(bankId ? `/questions/banks/${bankId}` : '/questions/banks');
  });
}

module.exports = new QuestionController();
