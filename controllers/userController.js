const User = require('../models/User');
const Transaction = require('../models/Transaction');

// Update own profile
const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = req.body.name || user.name;
      
      // Only check and update email if it's actually different from the current one
      if (req.body.email && req.body.email !== user.email) {
        const emailExists = await User.findOne({ email: req.body.email });
        if (emailExists) {
          return res.status(400).json({ success: false, message: 'Email is already associated with another account' });
        }
        user.email = req.body.email;
      }

      if (req.body.password) {
        const bcrypt = require('bcrypt');
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(req.body.password, salt);
      }

      const updatedUser = await user.save();

      res.status(200).json({
        success: true,
        data: {
          _id: updatedUser._id,
          name: updatedUser.name,
          email: updatedUser.email,
          role: updatedUser.role,
        }
      });
    } else {
      res.status(404).json({ success: false, message: 'User not found' });
    }
  } catch (error) {
    // Handle MongoDB duplicate key error (E11000)
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'This email is already in use' });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all users (Admin/Analyst only) with filtering
const getUsers = async (req, res) => {
  try {
    const { search, role, status } = req.query;
    let query = { isDeleted: false };
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (role && role !== 'All') {
      query.role = role;
    }
    
    if (status && status !== 'All') {
      query.isActive = status === 'Active';
    }
    
    const users = await User.find(query).select('-password').sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get specific user details with financial summary (Admin/Analyst only)
const getUserDetails = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const transactions = await Transaction.find({ userId: user._id, isDeleted: false }).sort({ date: -1 });
    
    const summary = transactions.reduce((acc, curr) => {
      if (curr.type === 'income') {
        acc.totalIncome += curr.amount;
      } else {
        acc.totalExpenditure += curr.amount;
      }
      return acc;
    }, { totalIncome: 0, totalExpenditure: 0 });

    summary.balance = summary.totalIncome - summary.totalExpenditure;

    res.status(200).json({
      success: true,
      data: {
        user,
        summary,
        transactions
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update user data (Admin/Analyst only)
const updateUser = async (req, res) => {
  try {
    const { name, email, role } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (name) user.name = name;
    
    if (email && email !== user.email) {
      const emailExists = await User.findOne({ email });
      if (emailExists) {
        return res.status(400).json({ success: false, message: 'This email endpoint is already in use by another identity' });
      }
      user.email = email;
    }

    if (role) user.role = role;
    
    await user.save();

    res.status(200).json({ success: true, message: 'Identity record updated successfully', data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Toggle user active status (Admin only)
const toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Prevent admin from deactivating themselves
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot deactivate your own account' });
    }

    user.isActive = !user.isActive;
    await user.save();

    res.status(200).json({ success: true, message: `User status changed to ${user.isActive ? 'Active' : 'Inactive'}`, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete user (Admin only)
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Prevent admin from deleting themselves (optional but safe)
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot delete yourself' });
    }

    await user.deleteOne();
    res.status(200).json({ success: true, message: 'User deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Soft delete own user account (Viewer/Analyst)
const deleteMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Optional: Prevent admins from accidentally deleting themselves via this route
    if (user.role === 'Admin') {
       return res.status(400).json({ success: false, message: 'Admins cannot delete their own account using this route' });
    }

    user.isDeleted = true;
    user.isActive = false;
    await user.save();

    res.status(200).json({ success: true, message: 'Account successfully deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getUsers,
  getUserDetails,
  updateUser,
  deleteUser,
  toggleUserStatus,
  updateProfile,
  deleteMe
};
