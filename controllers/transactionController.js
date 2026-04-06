const Transaction = require('../models/Transaction');
const Joi = require('joi');

const transactionSchemaValidator = Joi.object({
  amount: Joi.number().positive().required(),
  type: Joi.string().valid('income', 'expense').required(),
  category: Joi.string().required(),
  date: Joi.date().required(),
  notes: Joi.string().allow('').optional(),
  userId: Joi.string().optional()
});

const getTransactions = async (req, res) => {
  try {
    const { category, type, startDate, endDate } = req.query;
    let query = { isDeleted: false };
    
    if (req.user.role === 'Viewer') {
      query.userId = req.user.id;
    }

    if (category) query.category = category;
    if (type) query.type = type;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const transactions = await Transaction.find(query).populate('createdBy', 'name email role');
    res.status(200).json({ success: true, count: transactions.length, data: transactions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const exportTransactions = async (req, res) => {
  try {
    const { category, startDate, endDate } = req.query;
    let query = { isDeleted: false };

    // Role-based security for export
    if (req.user.role === 'Viewer') {
      query.userId = req.user.id;
    }

    if (category) query.category = category;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const transactions = await Transaction.find(query)
      .populate('createdBy', 'name email role')
      .sort({ date: -1 });

    res.status(200).json({ success: true, data: transactions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createTransaction = async (req, res) => {
  try {
    const { error } = transactionSchemaValidator.validate(req.body);
    if (error) {
      return res.status(400).json({ success: false, message: error.details[0].message });
    }

    const transaction = await Transaction.create({
      ...req.body,
      userId: req.body.userId || req.user.id, // Target user
      status: req.user.role === 'Admin' ? 'approved' : 'pending',
      createdBy: req.user.id // Auditor/Originator
    });

    // Populate creator data so the frontend shows the name immediately
    await transaction.populate('createdBy', 'name email role');

    res.status(201).json({ success: true, data: transaction });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    let transaction = await Transaction.findOne({ _id: id, isDeleted: false });

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found or deleted' });
    }

    const updatedTransaction = await Transaction.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({ success: true, data: updatedTransaction });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`--- DELETE ATTEMPT: ${id} by User Role: ${req.user.role} ---`);
    
    const transaction = await Transaction.findById(id);

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    if (req.user.role !== 'Admin') {
      return res.status(403).json({ success: false, message: 'Only Admins can delete transactions' });
    }

    // Completely remove or soft-delete
    transaction.isDeleted = true;
    await transaction.save();

    console.log('--- DELETE SUCCESS ---');
    res.status(200).json({ success: true, message: 'Deleted successfully' });
  } catch (error) {
    console.error('--- DELETE ERROR ---', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

const approveTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const transaction = await Transaction.findOne({ _id: id, isDeleted: false });

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found or deleted' });
    }

    transaction.status = 'approved';
    await transaction.save();

    res.status(200).json({ success: true, message: 'Transaction approved', data: transaction });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  approveTransaction,
  exportTransactions
};
