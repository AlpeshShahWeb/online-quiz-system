const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const config = require('../config');

const generateAccessToken = (user) => {
  return jwt.sign(
    { id: user.id, role: user.role?.name || user.roleName, instituteId: user.instituteId },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );
};

const generateRefreshToken = () => uuidv4();

const verifyAccessToken = (token) => jwt.verify(token, config.jwt.secret);

const verifyRefreshToken = (token) => jwt.verify(token, config.jwt.refreshSecret);

const generateEmailToken = () => uuidv4();

const generateResetToken = () => uuidv4();

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  generateEmailToken,
  generateResetToken,
};
