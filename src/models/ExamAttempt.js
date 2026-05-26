module.exports = (sequelize, DataTypes) => {
  const modelOptions = require('./modelOptions');

  const ExamAttempt = sequelize.define('ExamAttempt', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    examId: { type: DataTypes.INTEGER, allowNull: false, field: 'exam_id' },
    studentId: { type: DataTypes.INTEGER, allowNull: false, field: 'student_id' },
    startedAt: { type: DataTypes.DATE, field: 'started_at' },
    submittedAt: { type: DataTypes.DATE, field: 'submitted_at' },
    timeSpentSeconds: { type: DataTypes.INTEGER, defaultValue: 0, field: 'time_spent_seconds' },
    status: {
      type: DataTypes.ENUM('not_started', 'in_progress', 'submitted', 'auto_submitted', 'evaluated'),
      defaultValue: 'not_started',
    },
    tabSwitchCount: { type: DataTypes.INTEGER, defaultValue: 0, field: 'tab_switch_count' },
    ipAddress: { type: DataTypes.STRING(45), field: 'ip_address' },
    userAgent: { type: DataTypes.TEXT, field: 'user_agent' },
    questionOrder: { type: DataTypes.JSONB, defaultValue: [], field: 'question_order' },
  }, {
    tableName: 'exam_attempts',
    ...modelOptions,
  });

  ExamAttempt.associate = (models) => {
    ExamAttempt.belongsTo(models.Exam, { foreignKey: 'exam_id', as: 'exam' });
    ExamAttempt.belongsTo(models.Student, { foreignKey: 'student_id', as: 'student' });
    ExamAttempt.hasMany(models.StudentAnswer, { foreignKey: 'attempt_id', as: 'answers' });
    ExamAttempt.hasOne(models.Result, { foreignKey: 'attempt_id', as: 'result' });
  };

  return ExamAttempt;
};
