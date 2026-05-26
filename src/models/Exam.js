module.exports = (sequelize, DataTypes) => {
  const Exam = sequelize.define('Exam', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    instituteId: { type: DataTypes.INTEGER, allowNull: false, field: 'institute_id' },
    subjectId: { type: DataTypes.INTEGER, field: 'subject_id' },
    createdBy: { type: DataTypes.INTEGER, field: 'created_by' },
    title: { type: DataTypes.STRING(300), allowNull: false },
    description: DataTypes.TEXT,
    instructions: DataTypes.TEXT,
    durationMinutes: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 60, field: 'duration_minutes' },
    totalMarks: { type: DataTypes.DECIMAL(8, 2), defaultValue: 0, field: 'total_marks' },
    passingMarks: { type: DataTypes.DECIMAL(8, 2), defaultValue: 0, field: 'passing_marks' },
    startTime: { type: DataTypes.DATE, field: 'start_time' },
    endTime: { type: DataTypes.DATE, field: 'end_time' },
    settings: {
      type: DataTypes.JSONB,
      defaultValue: {
        randomQuestions: false,
        randomOptions: false,
        negativeMarking: false,
        autoSubmit: true,
        questionShuffling: false,
        fullScreenMode: false,
        disableCopyPaste: true,
        disableRightClick: true,
        tabSwitchDetection: true,
        browserLockdown: false,
      },
    },
    status: { type: DataTypes.ENUM('draft', 'scheduled', 'active', 'completed', 'cancelled'), defaultValue: 'draft' },
    isPublished: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_published' },
  }, { tableName: 'exams', timestamps: true, createdAt: 'created_at', updatedAt: 'updated_at' });

  Exam.associate = (models) => {
    Exam.belongsTo(models.Institute, { foreignKey: 'institute_id', as: 'institute' });
    Exam.belongsTo(models.Subject, { foreignKey: 'subject_id', as: 'subject' });
    Exam.belongsTo(models.User, { foreignKey: 'created_by', as: 'creator' });
    Exam.hasMany(models.ExamQuestion, { foreignKey: 'exam_id', as: 'examQuestions' });
    Exam.hasMany(models.ExamAssignment, { foreignKey: 'exam_id', as: 'assignments' });
    Exam.hasMany(models.ExamAttempt, { foreignKey: 'exam_id', as: 'attempts' });
    Exam.hasMany(models.Result, { foreignKey: 'exam_id', as: 'results' });
  };

  return Exam;
};
