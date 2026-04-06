const Query = require('../models/Query');
const User = require('../models/User');
const nodemailer = require('nodemailer');

// @desc    Submit a new query
// @route   POST /api/queries
// @access  Private (Viewers only)
const submitQuery = async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ success: false, message: 'Please add a message' });
    }

    const query = await Query.create({
      user: req.user._id,
      userName: req.user.name,
      message,
    });

    // Notify all active Analysts
    try {
      const analysts = await User.find({ role: 'Analyst', isActive: true });
      const analystEmails = analysts.map(a => a.email);

      if (analystEmails.length > 0) {
        const transporter = nodemailer.createTransport({
          service: process.env.EMAIL_SERVICE || 'gmail',
          auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
          },
        });

        await transporter.sendMail({
          from: `"ZORVYN Support Portal" <${process.env.EMAIL_USER}>`,
          to: analystEmails,
          subject: `New Support Inquiry from ${req.user.name}`,
          html: `
            <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px; max-width: 600px;">
              <h2 style="color: #4f46e5; margin-bottom: 10px;">New User Inquiry</h2>
              <p>Hello Support Team,</p>
              <p>A new support query has been submitted by <b>${req.user.name}</b> (${req.user.email}).</p>
              <div style="background-color: #f3f4f6; padding: 15px; border-left: 4px solid #4f46e5; margin: 20px 0; border-radius: 4px;">
                <p style="margin: 0; font-size: 1.1rem;">"${message}"</p>
              </div>
              <p>Please log in to the ZORVYN portal to view and respond to this inquiry.</p>
              <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 20px 0;" />
              <p style="font-size: 0.8rem; color: #6b7280;">Automated message from ZORVYN.</p>
            </div>
          `,
        });
        console.log('\x1b[42m\x1b[30m%s\x1b[0m', `  📧 QUERY NOTIFICATION SENT TO ANALYSTS: ${analystEmails.join(', ')} `);
      }
    } catch (mailError) {
      console.error('Failed to send query notification email:', mailError.message);
    }

    res.status(201).json({ success: true, data: query });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all queries
// @route   GET /api/queries
// @access  Private (Analyst/Admin)
const getQueries = async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === 'Analyst') {
      filter.message = { $not: /Analyst Account Request/i };
    }

    const queries = await Query.find(filter)
      .populate('user', 'name email role')
      .populate('respondedBy', 'name')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: queries.length, data: queries });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get my queries
// @route   GET /api/queries/my
// @access  Private (Viewer)
const getMyQueries = async (req, res) => {
  try {
    const queries = await Query.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, count: queries.length, data: queries });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Respond to a query
// @route   PATCH /api/queries/:id/respond
// @access  Private (Analyst/Admin)
const respondToQuery = async (req, res) => {
  try {
    const { response } = req.body;
    if (!response) {
      return res.status(400).json({ success: false, message: 'Please add a response' });
    }

    let query = await Query.findById(req.params.id);
    if (!query) {
      return res.status(404).json({ success: false, message: 'Query not found' });
    }

    query.response = response;
    query.status = 'resolved';
    query.respondedBy = req.user._id;
    await query.save();

    res.json({ success: true, data: query });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a query
// @route   DELETE /api/queries/:id
// @access  Private (Owner or Admin)
const deleteQuery = async (req, res) => {
  try {
    const query = await Query.findById(req.params.id);

    if (!query) {
      return res.status(404).json({ success: false, message: 'Query not found' });
    }

    // Check ownership
    if (query.user.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
      return res.status(401).json({ success: false, message: 'Not authorized to delete this query' });
    }

    await query.deleteOne();

    res.json({ success: true, message: 'Query removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  submitQuery,
  getQueries,
  getMyQueries,
  respondToQuery,
  deleteQuery,
};
