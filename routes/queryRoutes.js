const express = require('express');
const router = express.Router();
const {
  submitQuery,
  getQueries,
  getMyQueries,
  respondToQuery,
  deleteQuery,
} = require('../controllers/queryController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');

router.use(protect);

router.post('/', authorize('Viewer'), submitQuery);
router.get('/', authorize('Analyst', 'Admin'), getQueries);
router.get('/my', authorize('Viewer'), getMyQueries);
router.patch('/:id/respond', authorize('Analyst', 'Admin'), respondToQuery);
router.delete('/:id', deleteQuery);

module.exports = router;
