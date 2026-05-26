module.exports = (sequelize, DataTypes) => {
  const ExamQuestion = sequelize.define('ExamQuestion', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    examId: { type: DataTypes.INTEGER, allowNull: false, field: 'exam_id' },
    questionId: { type: DataTypes.INTEGER, allowNull: false, field: 'question_id' },
    sortOrder: { type: DataTypes.INTEGER, defaultValue: 0, field: 'sort_order' },
    marksOverride: { type: DataTypes.DECIMAL(5, 2), field: 'marks_override' },
  }, { tableName: 'exam_questions' });

  ExamQuestion.associate = (models) => {
    ExamQuestion.belongsTo(models.Exam, { foreignKey: 'exam_id', as: 'exam' });
    ExamQuestion.belongsTo(models.Question, { foreignKey: 'question_id', as: 'question' });
  };

  return ExamQuestion;
};
