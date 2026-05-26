module.exports = (sequelize, DataTypes) => {
  const StudentAnswer = sequelize.define('StudentAnswer', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    attemptId: { type: DataTypes.INTEGER, allowNull: false, field: 'attempt_id' },
    questionId: { type: DataTypes.INTEGER, allowNull: false, field: 'question_id' },
    selectedOptionIds: { type: DataTypes.ARRAY(DataTypes.INTEGER), defaultValue: [], field: 'selected_option_ids' },
    textAnswer: { type: DataTypes.TEXT, field: 'text_answer' },
    numericalAnswer: { type: DataTypes.DECIMAL(15, 4), field: 'numerical_answer' },
    matchAnswer: { type: DataTypes.JSONB, field: 'match_answer' },
    codingAnswer: { type: DataTypes.TEXT, field: 'coding_answer' },
    isCorrect: { type: DataTypes.BOOLEAN, field: 'is_correct' },
    marksAwarded: { type: DataTypes.DECIMAL(5, 2), defaultValue: 0, field: 'marks_awarded' },
    isMarkedForReview: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_marked_for_review' },
    isEvaluated: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_evaluated' },
    evaluatorRemarks: { type: DataTypes.TEXT, field: 'evaluator_remarks' },
    timeSpentSeconds: { type: DataTypes.INTEGER, defaultValue: 0, field: 'time_spent_seconds' },
  }, { tableName: 'student_answers' });

  StudentAnswer.associate = (models) => {
    StudentAnswer.belongsTo(models.ExamAttempt, { foreignKey: 'attempt_id', as: 'attempt' });
    StudentAnswer.belongsTo(models.Question, { foreignKey: 'question_id', as: 'question' });
  };

  return StudentAnswer;
};
