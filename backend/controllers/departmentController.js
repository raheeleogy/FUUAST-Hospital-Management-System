const Department = require('../models/Department');
const { logActivity } = require('../services/notificationService');

// GET /api/departments (Public)
const getDepartments = async (req, res, next) => {
  try {
    const includeInactive = req.query.all === 'true';
    const filter = includeInactive ? {} : { isActive: true };
    const departments = await Department.find(filter).sort({ name: 1 });
    res.json(departments);
  } catch (error) {
    next(error);
  }
};

// POST /api/departments (Admin)
const createDepartment = async (req, res, next) => {
  try {
    const { name, code, description, headOfDepartment, image, servicesOffered } = req.body;
    if (!name || !description) {
      return res.status(400).json({ message: 'Department name and description are required' });
    }

    const department = await Department.create({
      name: name.trim(),
      code: code || name.slice(0, 4).toUpperCase(),
      description,
      headOfDepartment: headOfDepartment || '',
      image: image || '',
      servicesOffered: Array.isArray(servicesOffered) ? servicesOffered : [],
    });

    await logActivity({
      user: req.user,
      action: 'Department Created',
      module: 'Departments',
      details: `Added department ${department.name}`,
    });

    res.status(201).json(department);
  } catch (error) {
    next(error);
  }
};

// PUT /api/departments/:id (Admin)
const updateDepartment = async (req, res, next) => {
  try {
    const department = await Department.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!department) return res.status(404).json({ message: 'Department not found' });

    await logActivity({
      user: req.user,
      action: 'Department Updated',
      module: 'Departments',
      details: `Updated department ${department.name}`,
    });

    res.json(department);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/departments/:id (Admin)
const deleteDepartment = async (req, res, next) => {
  try {
    const department = await Department.findByIdAndDelete(req.params.id);
    if (!department) return res.status(404).json({ message: 'Department not found' });

    await logActivity({
      user: req.user,
      action: 'Department Deleted',
      module: 'Departments',
      details: `Deleted department ${department.name}`,
    });

    res.json({ message: 'Department removed successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDepartments, createDepartment, updateDepartment, deleteDepartment };
