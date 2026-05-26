'use strict';

const { Sequelize } = require('sequelize');
const config = require('../config/database');

const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

const modelOptions = require('./modelOptions');

const sequelize = new Sequelize(dbConfig.database, dbConfig.username, dbConfig.password, {
  host: dbConfig.host,
  port: dbConfig.port,
  dialect: dbConfig.dialect,
  logging: dbConfig.logging ?? false,
  pool: dbConfig.pool,
  define: modelOptions,
});

const db = {};

const modelFiles = [
  'Role', 'Plan', 'Institute', 'User', 'RefreshToken',
  'Class', 'Subject', 'Teacher', 'Student',
  'QuestionBank', 'Question', 'QuestionOption',
  'Exam', 'ExamQuestion', 'ExamAssignment',
  'ExamAttempt', 'StudentAnswer', 'Result',
  'Certificate', 'Notification', 'ActivityLog', 'Setting',
];

modelFiles.forEach((file) => {
  const model = require(`./${file}`)(sequelize, Sequelize.DataTypes);
  db[model.name] = model;
});

Object.keys(db).forEach((modelName) => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;
