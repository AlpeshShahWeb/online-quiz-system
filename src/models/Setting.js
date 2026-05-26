module.exports = (sequelize, DataTypes) => {
  const Setting = sequelize.define('Setting', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    instituteId: { type: DataTypes.INTEGER, field: 'institute_id' },
    key: { type: DataTypes.STRING(100), allowNull: false },
    value: { type: DataTypes.JSONB, defaultValue: {} },
    category: { type: DataTypes.STRING(50), defaultValue: 'general' },
    description: DataTypes.TEXT,
    isGlobal: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_global' },
  }, { tableName: 'settings' });

  Setting.associate = (models) => {
    Setting.belongsTo(models.Institute, { foreignKey: 'institute_id', as: 'institute' });
  };

  return Setting;
};
