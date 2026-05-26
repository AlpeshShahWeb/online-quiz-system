'use strict';
const bcrypt = require('bcryptjs');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await queryInterface.bulkInsert('roles', [
      { name: 'super_admin',         display_name: 'Super Admin',           description: 'Full system access',           permissions: JSON.stringify({ all: true }), is_active: true, created_at: new Date(), updated_at: new Date() },
      { name: 'institute_admin',     display_name: 'Institute Admin',       description: 'Institute management',         permissions: JSON.stringify({ institute: true }), is_active: true, created_at: new Date(), updated_at: new Date() },
      { name: 'teacher',             display_name: 'Teacher',               description: 'Exam and question management', permissions: JSON.stringify({ exam: true, questions: true }), is_active: true, created_at: new Date(), updated_at: new Date() },
      { name: 'student',             display_name: 'Student',               description: 'Exam attempt and results',     permissions: JSON.stringify({ exam_attempt: true }), is_active: true, created_at: new Date(), updated_at: new Date() },
    ]);

    await queryInterface.bulkInsert('plans', [
      { name: 'Free',         description: 'Basic plan for small institutes',     max_students: 50,    max_teachers: 5,   max_exams: 10,   max_questions: 500,    price: 0,      duration_days: 365, features: JSON.stringify({}), is_active: true, created_at: new Date(), updated_at: new Date() },
      { name: 'Standard',     description: 'Standard plan for medium institutes', max_students: 500,   max_teachers: 25,  max_exams: 100,  max_questions: 5000,   price: 99.99,  duration_days: 365, features: JSON.stringify({ reports: true }), is_active: true, created_at: new Date(), updated_at: new Date() },
      { name: 'Enterprise',   description: 'Unlimited plan for large institutes', max_students: 10000, max_teachers: 500, max_exams: 1000, max_questions: 100000, price: 499.99, duration_days: 365, features: JSON.stringify({ reports: true, analytics: true, api: true, backup: true }), is_active: true, created_at: new Date(), updated_at: new Date() },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('plans', null, {});
    await queryInterface.bulkDelete('roles', null, {});
  },
};
