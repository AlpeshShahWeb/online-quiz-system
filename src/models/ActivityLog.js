module.exports = (sequelize, DataTypes) => {
  const ActivityLog = sequelize.define('ActivityLog', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    userId: { type: DataTypes.INTEGER, field: 'user_id' },
    instituteId: { type: DataTypes.INTEGER, field: 'institute_id' },
    action: { type: DataTypes.STRING(100), allowNull: false },
    entityType: { type: DataTypes.STRING(50), field: 'entity_type' },
    entityId: { type: DataTypes.INTEGER, field: 'entity_id' },
    description: DataTypes.TEXT,
    ipAddress: { type: DataTypes.STRING(45), field: 'ip_address' },
    userAgent: { type: DataTypes.TEXT, field: 'user_agent' },
    metadata: { type: DataTypes.JSONB, defaultValue: {} },
  }, { tableName: 'activity_logs', updatedAt: true, createdAt: true });

  ActivityLog.associate = (models) => {
    ActivityLog.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
    ActivityLog.belongsTo(models.Institute, { foreignKey: 'institute_id', as: 'institute' });
  };

  return ActivityLog;
};
