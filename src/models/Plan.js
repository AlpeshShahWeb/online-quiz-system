module.exports = (sequelize, DataTypes) => {
  const Plan = sequelize.define('Plan', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    description: DataTypes.TEXT,
    maxStudents: { type: DataTypes.INTEGER, defaultValue: 100, field: 'max_students' },
    maxTeachers: { type: DataTypes.INTEGER, defaultValue: 10, field: 'max_teachers' },
    maxExams: { type: DataTypes.INTEGER, defaultValue: 50, field: 'max_exams' },
    maxQuestions: { type: DataTypes.INTEGER, defaultValue: 1000, field: 'max_questions' },
    price: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
    durationDays: { type: DataTypes.INTEGER, defaultValue: 365, field: 'duration_days' },
    features: { type: DataTypes.JSONB, defaultValue: {} },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'is_active' },
  }, { tableName: 'plans' });

  Plan.associate = (models) => {
    Plan.hasMany(models.Institute, { foreignKey: 'plan_id', as: 'institutes' });
  };

  return Plan;
};
