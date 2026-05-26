// Migration to add Exam timestamp columns if missing
'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Add created_at column if it does not exist
    await queryInterface.sequelize.query(
      `ALTER TABLE "exams" ADD COLUMN IF NOT EXISTS "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP;`
    );
    // Add updated_at column if it does not exist
    await queryInterface.sequelize.query(
      `ALTER TABLE "exams" ADD COLUMN IF NOT EXISTS "updated_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP;`
    );
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('exams', 'created_at');
    await queryInterface.removeColumn('exams', 'updated_at');
  }
};
