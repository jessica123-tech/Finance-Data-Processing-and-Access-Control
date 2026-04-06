const LoginAudit = require('../models/LoginAudit');

const getRecentLogins = async (req, res) => {
  try {
    // If admin, show more, if not, show recent
    const query = {};
    const logins = await LoginAudit.find(query)
      .sort({ loginTime: -1 })
      .limit(100)
      .populate('userId', 'name email role');

    res.status(200).json({
      success: true,
      data: logins
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getMyLogins = async (req, res) => {
  try {
    const logins = await LoginAudit.find({ userId: req.user._id })
      .sort({ loginTime: -1 })
      .limit(10);
    
    res.status(200).json({
      success: true,
      data: logins
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteLoginActivity = async (req, res) => {
  try {
    const login = await LoginAudit.findById(req.params.id);
    if (!login) {
      return res.status(404).json({ success: false, message: 'Login record not found' });
    }

    // Security check: only the owner or an admin can delete a login record
    if (login.userId.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }

    await login.deleteOne();
    res.status(200).json({ success: true, message: 'Login record deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getRecentLogins, deleteLoginActivity, getMyLogins };
