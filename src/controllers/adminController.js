const db = require('../models');
const { success } = require('../helpers/responseHelper');
const { asyncHandler } = require('../middleware/errorHandler');
const AppError = require('../utils/AppError');

class AdminController {
  // List institutes
  listInstitutes = asyncHandler(async (req, res) => {
    const institutes = await db.Institute.findAll({ include: [{ model: db.Plan, as: 'plan' }] });
    const plans = await db.Plan.findAll({ where: { isActive: true } });
    if (req.originalUrl.startsWith('/api/')) return success(res, institutes);
    res.render('admin/institutes', { title: 'Manage Institutes', institutes, plans });
  });

  // Create institute
  createInstitute = asyncHandler(async (req, res) => {
    const institute = await db.Institute.create(req.body);
    if (req.originalUrl.startsWith('/api/')) return success(res, institute, 'Institute created', 201);
    res.redirect('/admin/institutes');
  });

  // List plans
  listPlans = asyncHandler(async (req, res) => {
    const plans = await db.Plan.findAll({ where: { isActive: true } });
    if (req.originalUrl.startsWith('/api/')) return success(res, plans);
    res.render('admin/plans', { title: 'Manage Plans', plans });
  });

  // List users
  listUsers = asyncHandler(async (req, res) => {
    const users = await db.User.findAll({
      include: [{ model: db.Role, as: 'role' }, { model: db.Institute, as: 'institute' }],
    });
    const roles = await db.Role.findAll();
    const institutes = await db.Institute.findAll();
    if (req.originalUrl.startsWith('/api/')) return success(res, users);
    res.render('admin/users', { title: 'Manage Users', users, roles, institutes });
  });

  // Create user
  createUser = asyncHandler(async (req, res) => {
    const { username, name, email, password, roleId, instituteId } = req.body;
    const nameParts = name ? name.trim().split(' ') : [];
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';
    const newUser = await db.User.create({
      username,
      email,
      password,
      firstName,
      lastName,
      roleId,
      instituteId: instituteId || null,
      isActive: true,
      createdBy: req.user?.id,
    });
    if (req.originalUrl.startsWith('/api/')) return success(res, newUser, 'User created', 201);
    req.flash?.('success', 'User created successfully');
    res.redirect('/admin/users');
  });

  // Render edit user form
  editUser = asyncHandler(async (req, res) => {
    const userId = req.params.id;
    const user = await db.User.findByPk(userId, {
      include: [{ model: db.Role, as: 'role' }, { model: db.Institute, as: 'institute' }],
    });
    if (!user) throw new AppError('User not found', 404);
    const roles = await db.Role.findAll();
    const institutes = await db.Institute.findAll();
    if (req.originalUrl.startsWith('/api/')) return success(res, user);
    res.render('admin/users_edit', { title: 'Edit User', user, roles, institutes });
  });

  // Update user
  updateUser = asyncHandler(async (req, res) => {
    const userId = req.params.id;
    const { username, name, email, password, roleId, instituteId, isActive } = req.body;
    const nameParts = name ? name.trim().split(' ') : [];
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';
    const user = await db.User.findByPk(userId);
    if (!user) throw new AppError('User not found', 404);
    await user.update({
      username,
      email,
      firstName,
      lastName,
      roleId,
      instituteId: instituteId || null,
      isActive: isActive === 'true' || isActive === true,
    });
    if (password) {
      user.password = password; // triggers beforeUpdate hook for hashing
      await user.save();
    }
    if (req.originalUrl.startsWith('/api/')) return success(res, user, 'User updated', 200);
    req.flash?.('success', 'User updated successfully');
    res.redirect('/admin/users');
  });

  // Delete user
  deleteUser = asyncHandler(async (req, res) => {
    const userId = req.params.id;
    const user = await db.User.findByPk(userId);
    if (!user) throw new AppError('User not found', 404);
    await user.destroy();
    if (req.originalUrl.startsWith('/api/')) return success(res, null, 'User deleted', 200);
    req.flash?.('success', 'User deleted successfully');
    res.redirect('/admin/users');
  });

  // Backup database (placeholder – actual implementation unchanged)
  backupDatabase = asyncHandler(async (req, res) => {
    const { exec } = require('child_process');
    const backupPath = `./uploads/backup_${Date.now()}.sql`;
    exec(`pg_dump -h ${process.env.DB_HOST} -U ${process.env.DB_USER} -d ${process.env.DB_NAME} -f ${backupPath}`, (err) => {
      if (err) throw new AppError('Backup failed', 500);
    });
    return success(res, { path: backupPath }, 'Backup initiated');
  });

  // Get global settings
  getSettings = asyncHandler(async (req, res) => {
    const settings = await db.Setting.findAll({ where: { isGlobal: true } });
    return success(res, settings);
  });
}

module.exports = new AdminController();
