const Notification = require('../models/Notification');
const ActivityLog = require('../models/ActivityLog');

const createNotification = async ({
  recipientUser = null,
  recipientEmail = '',
  targetRole = 'Admin',
  title,
  message,
  type = 'System',
}) => {
  try {
    return await Notification.create({
      recipientUser,
      recipientEmail,
      targetRole,
      title,
      message,
      type,
    });
  } catch (error) {
    console.error('Notification creation error:', error.message);
    return null;
  }
};

const logActivity = async ({ user = null, action, module = 'General', details = '' }) => {
  try {
    return await ActivityLog.create({
      user: user?._id || null,
      userName: user?.name || 'System / Public',
      userRole: user?.role || 'Guest',
      action,
      module,
      details,
    });
  } catch (error) {
    console.error('Activity log error:', error.message);
    return null;
  }
};

module.exports = { createNotification, logActivity };
