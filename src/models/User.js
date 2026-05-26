const bcrypt = require('bcryptjs');
const config = require('../config');

module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    instituteId: { type: DataTypes.INTEGER, field: 'institute_id' },
    roleId: { type: DataTypes.INTEGER, allowNull: false, field: 'role_id' },
    username: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    email: { type: DataTypes.STRING(255), allowNull: false, unique: true },
    password: { type: DataTypes.STRING(255), allowNull: false },
    firstName: { type: DataTypes.STRING(100), allowNull: false, field: 'first_name' },
    lastName: { type: DataTypes.STRING(100), allowNull: false, field: 'last_name' },
    phone: DataTypes.STRING(20),
    avatar: DataTypes.STRING(500),
    language: { type: DataTypes.STRING(10), defaultValue: 'en' },
    isEmailVerified: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_email_verified' },
    emailVerificationToken: { type: DataTypes.STRING(255), field: 'email_verification_token' },
    passwordResetToken: { type: DataTypes.STRING(255), field: 'password_reset_token' },
    passwordResetExpires: { type: DataTypes.DATE, field: 'password_reset_expires' },
    failedLoginAttempts: { type: DataTypes.INTEGER, defaultValue: 0, field: 'failed_login_attempts' },
    lockedUntil: { type: DataTypes.DATE, field: 'locked_until' },
    lastLogin: { type: DataTypes.DATE, field: 'last_login' },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'is_active' },
  }, {
    tableName: 'users',
    hooks: {
      beforeCreate: async (user) => {
        if (user.password) {
          user.password = await bcrypt.hash(user.password, config.security.bcryptRounds);
        }
      },
      beforeUpdate: async (user) => {
        if (user.changed('password')) {
          user.password = await bcrypt.hash(user.password, config.security.bcryptRounds);
        }
      },
    },
  });

  User.prototype.validatePassword = async function (password) {
    return bcrypt.compare(password, this.password);
  };

  User.prototype.getFullName = function () {
    return `${this.firstName} ${this.lastName}`;
  };

  User.prototype.isLocked = function () {
    return this.lockedUntil && new Date(this.lockedUntil) > new Date();
  };

  User.associate = (models) => {
    User.belongsTo(models.Role, { foreignKey: 'role_id', as: 'role' });
    User.belongsTo(models.Institute, { foreignKey: 'institute_id', as: 'institute' });
    User.hasOne(models.Student, { foreignKey: 'user_id', as: 'student' });
    User.hasOne(models.Teacher, { foreignKey: 'user_id', as: 'teacher' });
    User.hasMany(models.RefreshToken, { foreignKey: 'user_id', as: 'refreshTokens' });
    User.hasMany(models.Notification, { foreignKey: 'user_id', as: 'notifications' });
  };

  return User;
};
