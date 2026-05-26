const db = require('../models');

class QuestionRepository {
  findById(id) {
    return db.Question.findByPk(id, {
      include: [
        { model: db.QuestionOption, as: 'options', order: [['sortOrder', 'ASC']] },
        { model: db.Subject, as: 'subject' },
      ],
    });
  }

  findByBank(bankId, filters = {}) {
    return db.Question.findAll({
      where: { questionBankId: bankId, ...filters },
      include: [{ model: db.QuestionOption, as: 'options' }],
      order: [['created_at', 'DESC']],
    });
  }

  create(data, options = [], transaction) {
    return db.sequelize.transaction(async (t) => {
      const txn = transaction || t;
      const question = await db.Question.create(data, { transaction: txn });
      if (options.length) {
        await db.QuestionOption.bulkCreate(
          options.map((opt, i) => ({ ...opt, questionId: question.id, sortOrder: i })),
          { transaction: txn }
        );
      }
      return question;
    });
  }

  bulkCreate(questions) {
    return db.Question.bulkCreate(questions);
  }

  update(id, data, options = []) {
    return db.sequelize.transaction(async (t) => {
      const question = await db.Question.findByPk(id, { transaction: t });
      if (!question) throw new Error('Question not found');
      await question.update(data, { transaction: t });
      await db.QuestionOption.destroy({ where: { questionId: id }, transaction: t });
      if (options.length) {
        await db.QuestionOption.bulkCreate(
          options.map((opt, i) => ({ ...opt, questionId: id, sortOrder: i })),
          { transaction: t }
        );
      }
      return question;
    });
  }

  delete(id) {
    return db.sequelize.transaction(async (t) => {
      await db.QuestionOption.destroy({ where: { questionId: id }, transaction: t });
      await db.Question.destroy({ where: { id }, transaction: t });
    });
  }
}

module.exports = new QuestionRepository();
