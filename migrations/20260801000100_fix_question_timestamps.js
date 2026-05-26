'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Add underscored columns
    await queryInterface.addColumn('questions', 'created_at', {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
    });
    await queryInterface.addColumn('questions', 'updated_at', {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
    });
    // Remove old camelCase columns if they exist
    await queryInterface.removeColumn('questions', 'createdAt').catch(() => {});
    await queryInterface.removeColumn('questions', 'updatedAt').catch(() => {});
  },
  down: async (queryInterface, Sequelize) => {
    // Re‑add camelCase columns
    await queryInterface.addColumn('questions', 'createdAt', {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
    });
    await queryInterface.addColumn('questions', 'updatedAt', {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
    });
    // Remove underscored columns
    await queryInterface.removeColumn('questions', 'created_at');
    await queryInterface.removeColumn('questions', 'updated_at');
  }
};
