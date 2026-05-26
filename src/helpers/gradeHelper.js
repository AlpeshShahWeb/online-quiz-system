const config = require('../config');

const calculateGrade = (percentage) => {
  const grades = config.grades;
  for (const [grade, range] of Object.entries(grades)) {
    if (percentage >= range.min && percentage <= range.max) {
      return grade;
    }
  }
  return 'F';
};

const calculatePercentage = (obtained, total) => {
  if (!total || total === 0) return 0;
  return Math.round((obtained / total) * 10000) / 100;
};

const calculateAccuracy = (correct, attempted) => {
  if (!attempted || attempted === 0) return 0;
  return Math.round((correct / attempted) * 10000) / 100;
};

module.exports = { calculateGrade, calculatePercentage, calculateAccuracy };
