module.exports = (sequelize, DataTypes) => {
  const RefreshToken = sequelize.define('RefreshToken', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    userId: { type: DataTypes.INTEGER, allowNull: false, field: 'user_id' },
    token: { type: DataTypes.STRING(500), allowNull: false, unique: true },
    expiresAt: { type: DataTypes.DATE, allowNull: false, field: 'expires_at' },
    isRevoked: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_revoked' },
  }, { tableName: 'refresh_tokens' });

  RefreshToken.associate = (models) => {
    RefreshToken.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
  };

  return RefreshToken;
};
