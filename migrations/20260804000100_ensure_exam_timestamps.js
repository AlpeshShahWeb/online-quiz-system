// Migration to ensure Exam timestamps exist
'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Add created_at if it doesn't exist
    await queryInterface.addColumn('exams', 'created_at', {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
    }).catch(() => {});
    // Add updated_at if it doesn't exist
    await queryInterface.addColumn('exams', 'updated_at', {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
    }).catch(() => {});
    // Remove any camelCase columns if present
    await queryInterface.removeColumn('exams', 'createdAt').catch(() => {});
    await queryInterface.removeColumn('exams', 'updatedAt').catch(() => {});
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('exams', 'created_at').catch(() => {});
    await queryInterface.removeColumn('exams', 'updated_at').catch(() => {});
    // Re‑add camelCase columns in case they were removed
    await queryInterface.addColumn('exams', 'createdAt', {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
    }).catch(() => {});
    await queryInterface.addColumn('exams', 'updatedAt', {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
    }).catch(() => {});
  }
};
