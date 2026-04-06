const express = require('express');
const router = express.Router();
const { 
  getUsers, 
  getUserDetails,
  updateUser, 
  deleteUser, 
  toggleUserStatus,
  updateProfile,
  deleteMe
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');

// Protected route for ALL users (Viewer, Analyst, Admin)
router.use(protect);
router.put('/profile', updateProfile);
router.delete('/me', deleteMe);

// Routes for Analysts and Admins to see user lists and details
router.get('/', authorize('Admin', 'Analyst'), getUsers);
router.get('/:id/details', authorize('Admin', 'Analyst'), getUserDetails);

// Actions for Admins and Analysts
router.use(authorize('Admin', 'Analyst'));

router.put('/:id', updateUser);
router.patch('/:id/toggle-status', toggleUserStatus);

// Deletion is for Admins only
router.delete('/:id', authorize('Admin'), deleteUser);

module.exports = router;
