module.exports = (sequelize, DataTypes) => {
  const Teacher = sequelize.define('Teacher', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    userId: { type: DataTypes.INTEGER, allowNull: false, unique: true, field: 'user_id' },
    instituteId: { type: DataTypes.INTEGER, allowNull: false, field: 'institute_id' },
    employeeId: { type: DataTypes.STRING(50), field: 'employee_id' },
    department: DataTypes.STRING(100),
    qualification: DataTypes.STRING(200),
    specialization: DataTypes.STRING(200),
    joiningDate: { type: DataTypes.DATEONLY, field: 'joining_date' },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'is_active' },
  }, { tableName: 'teachers' });

  Teacher.associate = (models) => {
    Teacher.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
    Teacher.belongsTo(models.Institute, { foreignKey: 'institute_id', as: 'institute' });
  };

  return Teacher;
};
