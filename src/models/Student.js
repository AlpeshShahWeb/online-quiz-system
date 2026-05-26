module.exports = (sequelize, DataTypes) => {
  const Student = sequelize.define('Student', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    userId: { type: DataTypes.INTEGER, allowNull: false, unique: true, field: 'user_id' },
    instituteId: { type: DataTypes.INTEGER, allowNull: false, field: 'institute_id' },
    classId: { type: DataTypes.INTEGER, field: 'class_id' },
    rollNumber: { type: DataTypes.STRING(50), field: 'roll_number' },
    admissionNumber: { type: DataTypes.STRING(50), field: 'admission_number' },
    dateOfBirth: { type: DataTypes.DATEONLY, field: 'date_of_birth' },
    gender: DataTypes.ENUM('male', 'female', 'other'),
    guardianName: { type: DataTypes.STRING(200), field: 'guardian_name' },
    guardianPhone: { type: DataTypes.STRING(20), field: 'guardian_phone' },
    enrollmentDate: { type: DataTypes.DATEONLY, field: 'enrollment_date' },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'is_active' },
  }, { tableName: 'students' });

  Student.associate = (models) => {
    Student.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
    Student.belongsTo(models.Institute, { foreignKey: 'institute_id', as: 'institute' });
    Student.belongsTo(models.Class, { foreignKey: 'class_id', as: 'class' });
    Student.hasMany(models.ExamAttempt, { foreignKey: 'student_id', as: 'attempts' });
    Student.hasMany(models.Result, { foreignKey: 'student_id', as: 'results' });
  };

  return Student;
};
