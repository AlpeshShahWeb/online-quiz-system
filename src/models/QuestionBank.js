module.exports = (sequelize, DataTypes) => {
  const QuestionBank = sequelize.define('QuestionBank', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    instituteId: { type: DataTypes.INTEGER, allowNull: false, field: 'institute_id' },
    subjectId: { type: DataTypes.INTEGER, field: 'subject_id' },
    createdBy: { type: DataTypes.INTEGER, field: 'created_by' },
    name: { type: DataTypes.STRING(200), allowNull: false },
    description: DataTypes.TEXT,
    category: DataTypes.STRING(100),
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'is_active' },
  }, { tableName: 'question_banks' });

  QuestionBank.associate = (models) => {
    QuestionBank.belongsTo(models.Institute, { foreignKey: 'institute_id', as: 'institute' });
    QuestionBank.belongsTo(models.Subject, { foreignKey: 'subject_id', as: 'subject' });
    QuestionBank.belongsTo(models.User, { foreignKey: 'created_by', as: 'creator' });
    QuestionBank.hasMany(models.Question, { foreignKey: 'question_bank_id', as: 'questions' });
  };

  return QuestionBank;
};
