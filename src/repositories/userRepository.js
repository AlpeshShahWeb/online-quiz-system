const { Op } = require('sequelize');
const db = require('../models');

class UserRepository {
  findById(id) {
    return db.User.findByPk(id, {
      include: [
        { model: db.Role, as: 'role' },
        { model: db.Institute, as: 'institute' },
        { model: db.Student, as: 'student' },
        { model: db.Teacher, as: 'teacher' },
      ],
    });
  }

  findByIdentifier(identifier) {
    return db.User.findOne({
      where: { [Op.or]: [{ email: identifier }, { username: identifier }] },
      include: [{ model: db.Role, as: 'role' }],
    });
  }

  findAll(filters = {}, page = 1, limit = 20) {
    const offset = (page - 1) * limit;
    return db.User.findAndCountAll({
      where: filters,
      include: [{ model: db.Role, as: 'role' }, { model: db.Institute, as: 'institute' }],
      limit,
      offset,
      order: [['createdAt', 'DESC']],
    });
  }

  create(data) {
    return db.User.create(data);
  }

  update(id, data) {
    return db.User.update(data, { where: { id } });
  }
}

module.exports = new UserRepository();
