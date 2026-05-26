'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('question_banks', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      institute_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'institutes', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      subject_id: {
        type: Sequelize.INTEGER,
        references: { model: 'subjects', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      created_by: {
        type: Sequelize.INTEGER,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      name: {
        type: Sequelize.STRING(200),
        allowNull: false,
      },
      description: {
        type: Sequelize.TEXT,
      },
      category: {
        type: Sequelize.STRING(100),
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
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

    await queryInterface.createTable('questions', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      question_bank_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'question_banks', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      subject_id: {
        type: Sequelize.INTEGER,
        references: { model: 'subjects', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      created_by: {
        type: Sequelize.INTEGER,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      question_text: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      question_type: {
        type: Sequelize.ENUM(
          'mcq', 'multiple_select', 'true_false', 'fill_blank',
          'match_following', 'descriptive', 'coding', 'numerical'
        ),
        allowNull: false,
      },
      difficulty: {
        type: Sequelize.ENUM('easy', 'medium', 'hard'),
        defaultValue: 'medium',
      },
      marks: {
        type: Sequelize.DECIMAL(5, 2),
        defaultValue: 1,
      },
      negative_marks: {
        type: Sequelize.DECIMAL(5, 2),
        defaultValue: 0,
      },
      explanation: {
        type: Sequelize.TEXT,
      },
      media_url: {
        type: Sequelize.STRING(500),
      },
      coding_language: {
        type: Sequelize.STRING(50),
      },
      coding_test_cases: {
        type: Sequelize.JSONB,
        defaultValue: [],
      },
      match_pairs: {
        type: Sequelize.JSONB,
        defaultValue: [],
      },
      fill_blanks: {
        type: Sequelize.JSONB,
        defaultValue: [],
      },
      numerical_answer: {
        type: Sequelize.DECIMAL(15, 4),
      },
      numerical_tolerance: {
        type: Sequelize.DECIMAL(10, 4),
        defaultValue: 0,
      },
      tags: {
        type: Sequelize.ARRAY(Sequelize.STRING),
        defaultValue: [],
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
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

    await queryInterface.createTable('question_options', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      question_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'questions', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      option_text: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      is_correct: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      sort_order: {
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

    await queryInterface.addIndex('question_banks', ['institute_id']);
    await queryInterface.addIndex('question_banks', ['subject_id']);
    await queryInterface.addIndex('questions', ['question_bank_id']);
    await queryInterface.addIndex('questions', ['question_type']);
    await queryInterface.addIndex('questions', ['difficulty']);
    await queryInterface.addIndex('question_options', ['question_id']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('question_options');
    await queryInterface.dropTable('questions');
    await queryInterface.dropTable('question_banks');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_questions_question_type";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_questions_difficulty";');
  },
};
