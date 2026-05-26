module.exports = (sequelize, DataTypes) => {
  const Result = sequelize.define('Result', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    attemptId: { type: DataTypes.INTEGER, allowNull: false, unique: true, field: 'attempt_id' },
    examId: { type: DataTypes.INTEGER, allowNull: false, field: 'exam_id' },
    studentId: { type: DataTypes.INTEGER, allowNull: false, field: 'student_id' },
    totalMarks: { type: DataTypes.DECIMAL(8, 2), defaultValue: 0, field: 'total_marks' },
    obtainedMarks: { type: DataTypes.DECIMAL(8, 2), defaultValue: 0, field: 'obtained_marks' },
    percentage: { type: DataTypes.DECIMAL(5, 2), defaultValue: 0 },
    grade: DataTypes.STRING(5),
    rank: DataTypes.INTEGER,
    isPassed: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_passed' },
    correctCount: { type: DataTypes.INTEGER, defaultValue: 0, field: 'correct_count' },
    wrongCount: { type: DataTypes.INTEGER, defaultValue: 0, field: 'wrong_count' },
    unattemptedCount: { type: DataTypes.INTEGER, defaultValue: 0, field: 'unattempted_count' },
    accuracy: { type: DataTypes.DECIMAL(5, 2), defaultValue: 0 },
    isPublished: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_published' },
    publishedAt: { type: DataTypes.DATE, field: 'published_at' },
    analytics: { type: DataTypes.JSONB, defaultValue: {} },
  }, { tableName: 'results' });

  Result.associate = (models) => {
    Result.belongsTo(models.ExamAttempt, { foreignKey: 'attempt_id', as: 'attempt' });
    Result.belongsTo(models.Exam, { foreignKey: 'exam_id', as: 'exam' });
    Result.belongsTo(models.Student, { foreignKey: 'student_id', as: 'student' });
    Result.hasOne(models.Certificate, { foreignKey: 'result_id', as: 'certificate' });
  };

  return Result;
};
