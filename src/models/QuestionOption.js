module.exports = (sequelize, DataTypes) => {
  const QuestionOption = sequelize.define('QuestionOption', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    questionId: { type: DataTypes.INTEGER, allowNull: false, field: 'question_id' },
    optionText: { type: DataTypes.TEXT, allowNull: false, field: 'option_text' },
    isCorrect: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_correct' },
    sortOrder: { type: DataTypes.INTEGER, defaultValue: 0, field: 'sort_order' },
  }, { tableName: 'question_options' });

  QuestionOption.associate = (models) => {
    QuestionOption.belongsTo(models.Question, { foreignKey: 'question_id', as: 'question' });
  };

  return QuestionOption;
};
