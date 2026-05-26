module.exports = (sequelize, DataTypes) => {
  const Institute = sequelize.define('Institute', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(200), allowNull: false },
    code: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    email: DataTypes.STRING(255),
    phone: DataTypes.STRING(20),
    address: DataTypes.TEXT,
    logo: DataTypes.STRING(500),
    website: DataTypes.STRING(255),
    planId: { type: DataTypes.INTEGER, field: 'plan_id' },
    planExpiresAt: { type: DataTypes.DATE, field: 'plan_expires_at' },
    settings: { type: DataTypes.JSONB, defaultValue: {} },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'is_active' },
  }, { tableName: 'institutes' });

  Institute.associate = (models) => {
    Institute.belongsTo(models.Plan, { foreignKey: 'plan_id', as: 'plan' });
    Institute.hasMany(models.User, { foreignKey: 'institute_id', as: 'users' });
    Institute.hasMany(models.Student, { foreignKey: 'institute_id', as: 'students' });
    Institute.hasMany(models.Teacher, { foreignKey: 'institute_id', as: 'teachers' });
    Institute.hasMany(models.Class, { foreignKey: 'institute_id', as: 'classes' });
    Institute.hasMany(models.Subject, { foreignKey: 'institute_id', as: 'subjects' });
    Institute.hasMany(models.Exam, { foreignKey: 'institute_id', as: 'exams' });
    Institute.hasMany(models.QuestionBank, { foreignKey: 'institute_id', as: 'questionBanks' });
  };

  return Institute;
};
