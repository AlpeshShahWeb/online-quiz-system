module.exports = (sequelize, DataTypes) => {
  const Question = sequelize.define('Question', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    questionBankId: { type: DataTypes.INTEGER, allowNull: false, field: 'question_bank_id' },
    subjectId: { type: DataTypes.INTEGER, field: 'subject_id' },
    createdBy: { type: DataTypes.INTEGER, field: 'created_by' },
    questionText: { type: DataTypes.TEXT, allowNull: false, field: 'question_text' },
    questionType: {
      type: DataTypes.ENUM('mcq', 'multiple_select', 'true_false', 'fill_blank', 'match_following', 'descriptive', 'coding', 'numerical'),
      allowNull: false,
      field: 'question_type',
    },
    difficulty: { type: DataTypes.ENUM('easy', 'medium', 'hard'), defaultValue: 'medium' },
    marks: { type: DataTypes.DECIMAL(5, 2), defaultValue: 1 },
    negativeMarks: { type: DataTypes.DECIMAL(5, 2), defaultValue: 0, field: 'negative_marks' },
    explanation: DataTypes.TEXT,
    mediaUrl: { type: DataTypes.STRING(500), field: 'media_url' },
    codingLanguage: { type: DataTypes.STRING(50), field: 'coding_language' },
    codingTestCases: { type: DataTypes.JSONB, defaultValue: [], field: 'coding_test_cases' },
    matchPairs: { type: DataTypes.JSONB, defaultValue: [], field: 'match_pairs' },
    fillBlanks: { type: DataTypes.JSONB, defaultValue: [], field: 'fill_blanks' },
    numericalAnswer: { type: DataTypes.DECIMAL(15, 4), field: 'numerical_answer' },
    numericalTolerance: { type: DataTypes.DECIMAL(10, 4), defaultValue: 0, field: 'numerical_tolerance' },
    tags: { type: DataTypes.ARRAY(DataTypes.STRING), defaultValue: [] },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'is_active' },
  }, { tableName: 'questions', timestamps: true });

  Question.associate = (models) => {
    Question.belongsTo(models.QuestionBank, { foreignKey: 'question_bank_id', as: 'questionBank' });
    Question.belongsTo(models.Subject, { foreignKey: 'subject_id', as: 'subject' });
    Question.belongsTo(models.User, { foreignKey: 'created_by', as: 'creator' });
    Question.hasMany(models.QuestionOption, { foreignKey: 'question_id', as: 'options' });
    Question.hasMany(models.StudentAnswer, { foreignKey: 'question_id', as: 'studentAnswers' });
  };

  return Question;
};
