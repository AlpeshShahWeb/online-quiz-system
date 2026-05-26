'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('exam_attempts', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      exam_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'exams', key: 'id' },
        onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
      },
      student_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'students', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      started_at: {
        type: Sequelize.DATE,
      },
      submitted_at: {
        type: Sequelize.DATE,
      },
      time_spent_seconds: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
      },
      status: {
        type: Sequelize.ENUM('not_started', 'in_progress', 'submitted', 'auto_submitted', 'evaluated'),
        defaultValue: 'not_started',
      },
      tab_switch_count: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
      },
      ip_address: {
        type: Sequelize.STRING(45),
      },
      user_agent: {
        type: Sequelize.TEXT,
      },
      question_order: {
        type: Sequelize.JSONB,
        defaultValue: [],
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });

    await queryInterface.createTable('student_answers', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      attempt_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'exam_attempts', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      question_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'questions', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      selected_option_ids: {
        type: Sequelize.ARRAY(Sequelize.INTEGER),
        defaultValue: [],
      },
      text_answer: {
        type: Sequelize.TEXT,
      },
      numerical_answer: {
        type: Sequelize.DECIMAL(15, 4),
      },
      match_answer: {
        type: Sequelize.JSONB,
      },
      coding_answer: {
        type: Sequelize.TEXT,
      },
      is_correct: {
        type: Sequelize.BOOLEAN,
      },
      marks_awarded: {
        type: Sequelize.DECIMAL(5, 2),
        defaultValue: 0,
      },
      is_marked_for_review: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      is_evaluated: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      evaluator_remarks: {
        type: Sequelize.TEXT,
      },
      time_spent_seconds: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });

    await queryInterface.createTable('results', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      attempt_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        unique: true,
        references: { model: 'exam_attempts', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      exam_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'exams', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      student_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'students', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      total_marks: {
        type: Sequelize.DECIMAL(8, 2),
        defaultValue: 0,
      },
      obtained_marks: {
        type: Sequelize.DECIMAL(8, 2),
        defaultValue: 0,
      },
      percentage: {
        type: Sequelize.DECIMAL(5, 2),
        defaultValue: 0,
      },
      grade: {
        type: Sequelize.STRING(5),
      },
      rank: {
        type: Sequelize.INTEGER,
      },
      is_passed: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      correct_count: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
      },
      wrong_count: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
      },
      unattempted_count: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
      },
      accuracy: {
        type: Sequelize.DECIMAL(5, 2),
        defaultValue: 0,
      },
      is_published: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      published_at: {
        type: Sequelize.DATE,
      },
      analytics: {
        type: Sequelize.JSONB,
        defaultValue: {},
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });

    await queryInterface.addIndex('exam_attempts', ['exam_id']);
    await queryInterface.addIndex('exam_attempts', ['student_id']);
    await queryInterface.addIndex('exam_attempts', ['status']);
    await queryInterface.addIndex('student_answers', ['attempt_id']);
    await queryInterface.addIndex('student_answers', ['question_id']);
    await queryInterface.addIndex('results', ['exam_id']);
    await queryInterface.addIndex('results', ['student_id']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('results');
    await queryInterface.dropTable('student_answers');
    await queryInterface.dropTable('exam_attempts');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_exam_attempts_status";');
  },
};
