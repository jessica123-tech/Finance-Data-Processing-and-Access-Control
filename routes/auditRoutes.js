const express = require('express');
const router = express.Router();
const { getRecentLogins, deleteLoginActivity, getMyLogins } = require('../controllers/auditController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');

router.use(protect);

router.get('/', authorize('Admin', 'Analyst'), getRecentLogins);
router.get('/my-logins', getMyLogins);
router.delete('/:id', deleteLoginActivity);

module.exports = router;
