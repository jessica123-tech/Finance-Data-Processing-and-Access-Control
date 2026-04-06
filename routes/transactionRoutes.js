const express = require('express');
const router = express.Router();
const { 
  getTransactions, 
  createTransaction, 
  updateTransaction, 
  deleteTransaction, 
  approveTransaction,
  exportTransactions
} = require('../controllers/transactionController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');

router.use(protect);

router.route('/export')
  .get(exportTransactions);

router.route('/')
  .get(getTransactions)
  .post(authorize('Admin', 'Analyst'), createTransaction);

router.route('/:id')
  .put(authorize('Admin', 'Analyst'), updateTransaction)
  .delete(authorize('Admin'), deleteTransaction);

router.route('/:id/approve')
  .patch(authorize('Admin'), approveTransaction);

module.exports = router;
