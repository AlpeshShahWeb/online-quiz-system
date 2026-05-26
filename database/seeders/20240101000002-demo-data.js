'use strict';
const bcrypt = require('bcryptjs');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const password = await bcrypt.hash('Admin@123', 12);
    const now = new Date();
    const planExpires = new Date();
    planExpires.setFullYear(planExpires.getFullYear() + 1);

    await queryInterface.bulkInsert('institutes', [{
      name: 'Demo Institute of Technology',
      code: 'DIT001',
      email: 'admin@demo.edu',
      phone: '+1234567890',
      address: '123 Education Street, Demo City',
      plan_id: 2,
      plan_expires_at: planExpires,
      settings: JSON.stringify({ timezone: 'UTC', language: 'en' }),
      is_active: true,
      created_at: now,
      updated_at: now,
    }]);

    const roles = await queryInterface.sequelize.query('SELECT id, name FROM roles', { type: queryInterface.sequelize.QueryTypes.SELECT });
    const roleMap = Object.fromEntries(roles.map((r) => [r.name, r.id]));

    await queryInterface.bulkInsert('users', [
      { institute_id: null, role_id: roleMap.super_admin, username: 'superadmin', email: 'superadmin@olq.com', password, first_name: 'Super', last_name: 'Admin', is_email_verified: true, is_active: true, created_at: now, updated_at: now },
      { institute_id: 1, role_id: roleMap.institute_admin, username: 'instadmin', email: 'admin@demo.edu', password, first_name: 'Institute', last_name: 'Admin', is_email_verified: true, is_active: true, created_at: now, updated_at: now },
      { institute_id: 1, role_id: roleMap.teacher, username: 'teacher1', email: 'teacher@demo.edu', password, first_name: 'John', last_name: 'Teacher', is_email_verified: true, is_active: true, created_at: now, updated_at: now },
      { institute_id: 1, role_id: roleMap.student, username: 'student1', email: 'student@demo.edu', password, first_name: 'Jane', last_name: 'Student', is_email_verified: true, is_active: true, created_at: now, updated_at: now },
    ]);

    await queryInterface.bulkInsert('classes', [{
      institute_id: 1, name: 'Class 10', section: 'A', academic_year: '2025-26', is_active: true, created_at: now, updated_at: now,
    }]);

    await queryInterface.bulkInsert('subjects', [
      { institute_id: 1, name: 'Mathematics', code: 'MATH', is_active: true, created_at: now, updated_at: now },
      { institute_id: 1, name: 'Science', code: 'SCI', is_active: true, created_at: now, updated_at: now },
      { institute_id: 1, name: 'English', code: 'ENG', is_active: true, created_at: now, updated_at: now },
    ]);

    await queryInterface.bulkInsert('teachers', [{
      user_id: 3, institute_id: 1, employee_id: 'T001', department: 'Science', qualification: 'M.Sc', is_active: true, created_at: now, updated_at: now,
    }]);

    await queryInterface.bulkInsert('students', [{
      user_id: 4, institute_id: 1, class_id: 1, roll_number: 'STU001', admission_number: 'ADM001', gender: 'female', enrollment_date: '2025-06-01', is_active: true, created_at: now, updated_at: now,
    }]);

    await queryInterface.bulkInsert('question_banks', [{
      institute_id: 1, subject_id: 1, created_by: 3, name: 'Mathematics - General', category: 'Algebra', is_active: true, created_at: now, updated_at: now,
    }]);

    await queryInterface.bulkInsert('questions', [
      { question_bank_id: 1, subject_id: 1, created_by: 3, question_text: 'What is 2 + 2?', question_type: 'mcq', difficulty: 'easy', marks: 1, is_active: true, created_at: now, updated_at: now },
      { question_bank_id: 1, subject_id: 1, created_by: 3, question_text: 'The square root of 144 is 12.', question_type: 'true_false', difficulty: 'easy', marks: 1, is_active: true, created_at: now, updated_at: now },
      { question_bank_id: 1, subject_id: 1, created_by: 3, question_text: 'What is the value of π (pi) approximately?', question_type: 'numerical', difficulty: 'medium', marks: 2, numerical_answer: 3.14, numerical_tolerance: 0.01, is_active: true, created_at: now, updated_at: now },
    ]);

    await queryInterface.bulkInsert('question_options', [
      { question_id: 1, option_text: '3', is_correct: false, sort_order: 0, created_at: now, updated_at: now },
      { question_id: 1, option_text: '4', is_correct: true, sort_order: 1, created_at: now, updated_at: now },
      { question_id: 1, option_text: '5', is_correct: false, sort_order: 2, created_at: now, updated_at: now },
      { question_id: 1, option_text: '6', is_correct: false, sort_order: 3, created_at: now, updated_at: now },
      { question_id: 2, option_text: 'True', is_correct: true, sort_order: 0, created_at: now, updated_at: now },
      { question_id: 2, option_text: 'False', is_correct: false, sort_order: 1, created_at: now, updated_at: now },
    ]);

    await queryInterface.bulkInsert('exams', [{
      institute_id: 1, subject_id: 1, created_by: 3, title: 'Mathematics Mid-Term Exam', description: 'Mid-term assessment for Class 10', instructions: 'Answer all questions. No negative marking.', duration_minutes: 30, total_marks: 4, passing_marks: 2, start_time: now, end_time: new Date(now.getTime() + 86400000), settings: JSON.stringify({ randomQuestions: false, disableCopyPaste: true, disableRightClick: true, tabSwitchDetection: true }), status: 'active', is_published: true, created_at: now, updated_at: now,
    }]);

    await queryInterface.bulkInsert('exam_questions', [
      { exam_id: 1, question_id: 1, sort_order: 0, created_at: now, updated_at: now },
      { exam_id: 1, question_id: 2, sort_order: 1, created_at: now, updated_at: now },
      { exam_id: 1, question_id: 3, sort_order: 2, created_at: now, updated_at: now },
    ]);

    await queryInterface.bulkInsert('exam_assignments', [{
      exam_id: 1, student_id: 1, assigned_by: 3, assigned_at: now, created_at: now, updated_at: now,
    }]);
  },

  async down(queryInterface) {
    const tables = ['exam_assignments', 'exam_questions', 'exams', 'question_options', 'questions', 'question_banks', 'students', 'teachers', 'subjects', 'classes', 'users', 'institutes'];
    for (const table of tables) {
      await queryInterface.bulkDelete(table, null, {});
    }
  },
};
