const db = require('../models');

class ExamRepository {
  findById(id) {
    return db.Exam.findByPk(id, {
      include: [
        { model: db.Subject, as: 'subject' },
        { model: db.Institute, as: 'institute' },
        {
          model: db.ExamQuestion,
          as: 'examQuestions',
          include: [{ model: db.Question, as: 'question', include: [{ model: db.QuestionOption, as: 'options' }] }],
          order: [['sortOrder', 'ASC']],
        },
      ],
    });
  }

  findAll(filters = {}, page = 1, limit = 20) {
    const offset = (page - 1) * limit;
    return db.Exam.findAndCountAll({
      where: filters,
      include: [{ model: db.Subject, as: 'subject' }],
      limit,
      offset,
      order: [['created_at', 'DESC']],
    });
  }

  create(data, transaction) {
    return db.Exam.create(data, { transaction });
  }

  update(id, data) {
    return db.Exam.update(data, { where: { id } });
  }

  addQuestions(examId, questionIds) {
    const records = questionIds.map((qId, index) => ({
      examId,
      questionId: qId,
      sortOrder: index,
    }));
    return db.ExamQuestion.bulkCreate(records);
  }
}

module.exports = new ExamRepository();
