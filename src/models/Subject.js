module.exports = (sequelize, DataTypes) => {
  const Subject = sequelize.define('Subject', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    instituteId: { type: DataTypes.INTEGER, allowNull: false, field: 'institute_id' },
    name: { type: DataTypes.STRING(100), allowNull: false },
    code: DataTypes.STRING(20),
    description: DataTypes.TEXT,
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'is_active' },
  }, { tableName: 'subjects' });

  Subject.associate = (models) => {
    Subject.belongsTo(models.Institute, { foreignKey: 'institute_id', as: 'institute' });
    Subject.hasMany(models.Question, { foreignKey: 'subject_id', as: 'questions' });
    Subject.hasMany(models.Exam, { foreignKey: 'subject_id', as: 'exams' });
  };

  return Subject;
};
