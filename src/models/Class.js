module.exports = (sequelize, DataTypes) => {
  const Class = sequelize.define('Class', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    instituteId: { type: DataTypes.INTEGER, allowNull: false, field: 'institute_id' },
    name: { type: DataTypes.STRING(100), allowNull: false },
    section: DataTypes.STRING(10),
    academicYear: { type: DataTypes.STRING(20), field: 'academic_year' },
    description: DataTypes.TEXT,
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'is_active' },
  }, { tableName: 'classes' });

  Class.associate = (models) => {
    Class.belongsTo(models.Institute, { foreignKey: 'institute_id', as: 'institute' });
    Class.hasMany(models.Student, { foreignKey: 'class_id', as: 'students' });
  };

  return Class;
};
