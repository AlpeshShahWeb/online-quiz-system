module.exports = (sequelize, DataTypes) => {
  const Certificate = sequelize.define('Certificate', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    resultId: { type: DataTypes.INTEGER, allowNull: false, unique: true, field: 'result_id' },
    studentId: { type: DataTypes.INTEGER, allowNull: false, field: 'student_id' },
    examId: { type: DataTypes.INTEGER, allowNull: false, field: 'exam_id' },
    certificateNumber: { type: DataTypes.STRING(100), allowNull: false, unique: true, field: 'certificate_number' },
    qrCode: { type: DataTypes.STRING(500), field: 'qr_code' },
    verificationCode: { type: DataTypes.STRING(100), allowNull: false, unique: true, field: 'verification_code' },
    filePath: { type: DataTypes.STRING(500), field: 'file_path' },
    issuedAt: { type: DataTypes.DATE, field: 'issued_at' },
  }, { tableName: 'certificates' });

  Certificate.associate = (models) => {
    Certificate.belongsTo(models.Result, { foreignKey: 'result_id', as: 'result' });
    Certificate.belongsTo(models.Student, { foreignKey: 'student_id', as: 'student' });
    Certificate.belongsTo(models.Exam, { foreignKey: 'exam_id', as: 'exam' });
  };

  return Certificate;
};
