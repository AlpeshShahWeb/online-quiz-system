// Migration to fix Exam timestamps
'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('exams', 'created_at', {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
    });
    await queryInterface.addColumn('exams', 'updated_at', {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
    });
    // Remove old camelCase columns if they exist
    await queryInterface.removeColumn('exams', 'createdAt').catch(() => {});
    await queryInterface.removeColumn('exams', 'updatedAt').catch(() => {});
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('exams', 'createdAt', {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
    });
    await queryInterface.addColumn('exams', 'updatedAt', {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
    });
    await queryInterface.removeColumn('exams', 'created_at');
    await queryInterface.removeColumn('exams', 'updated_at');
  },
};
