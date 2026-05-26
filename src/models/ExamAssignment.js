module.exports = (sequelize, DataTypes) => {
  const ExamAssignment = sequelize.define('ExamAssignment', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    examId: { type: DataTypes.INTEGER, allowNull: false, field: 'exam_id' },
    studentId: { type: DataTypes.INTEGER, field: 'student_id' },
    classId: { type: DataTypes.INTEGER, field: 'class_id' },
    assignedBy: { type: DataTypes.INTEGER, field: 'assigned_by' },
    assignedAt: { type: DataTypes.DATE, field: 'assigned_at' },
  }, { tableName: 'exam_assignments' });

  ExamAssignment.associate = (models) => {
    ExamAssignment.belongsTo(models.Exam, { foreignKey: 'exam_id', as: 'exam' });
    ExamAssignment.belongsTo(models.Student, { foreignKey: 'student_id', as: 'student' });
    ExamAssignment.belongsTo(models.Class, { foreignKey: 'class_id', as: 'class' });
    ExamAssignment.belongsTo(models.User, { foreignKey: 'assigned_by', as: 'assigner' });
  };

  return ExamAssignment;
};
