const User = require('../models/User');
const Otp = require('../models/Otp');
const Query = require('../models/Query');
const LoginAudit = require('../models/LoginAudit');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const nodemailer = require('nodemailer');

const generateToken = (id, tokenVersion) => {
  return jwt.sign({ id, tokenVersion }, process.env.JWT_SECRET || 'secret', {
    expiresIn: '30d',
  });
};

const registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please add all fields' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    const userRole = role || 'Viewer';

    // Enforce single Admin rule
    if (userRole === 'Admin') {
      const adminExists = await User.findOne({ role: 'Admin' });
      if (adminExists) {
        return res.status(403).json({ success: false, message: 'An Admin account already exists. Only one Admin is allowed.' });
      }
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const isActive = userRole !== 'Analyst'; // Analysts start as inactive

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: userRole,
      isActive
    });

    if (user) {
      // If role is Analyst, generate approval OTP for Admin
      if (userRole === 'Analyst') {
        const otpValue = crypto.randomInt(100000, 999999).toString();
        // Use Analyst's email but note it's for Admin to verify
        await Otp.create({ email: user.email, otp: otpValue });
        
        // Send email to Admin
        try {
          const transporter = nodemailer.createTransport({
            service: process.env.EMAIL_SERVICE || 'gmail',
            auth: {
              user: process.env.EMAIL_USER,
              pass: process.env.EMAIL_PASS,
            },
          });

          await transporter.sendMail({
            from: `"ZORVYN System" <${process.env.EMAIL_USER}>`,
            to: 'jessica.boddu123@gmail.com', // Fixed specifically for Analyst Approval as requested
            subject: 'Action Required: New Analyst Account Approval',
            html: `<h3>ZORVYN: Analyst Approval</h3>
                   <p>A new analyst account request has been received from: <b>${user.email}</b></p>
                   <p style="font-size: 1.1rem;">Approval OTP: <b style="color: #4f46e5; letter-spacing: 2px;">${otpValue}</b></p>
                   <p>Enter this code in the system to activate the account.</p>`,
          });

          // Also send to Admin helpline interactions
          await Query.create({
            user: user._id,
            userName: user.name,
            message: `Analyst Account Request: ${user.email} - Approval OTP: ${otpValue}`,
            status: 'pending'
          });
          
          console.log('\x1b[42m\x1b[30m%s\x1b[0m', `  ðŸ“§ ANALYST OTP EMAILED TO: ${process.env.EMAIL_USER} `);
        } catch (mailError) {
          console.error('Mail Error:', mailError.message);
        }

        console.log('\x1b[43m\x1b[30m%s\x1b[0m', ' ========================================= ');
        console.log('\x1b[43m\x1b[30m%s\x1b[0m', `  ðŸ”‘ FOR USER: [ ${user.email} ] CODE: [ ${otpValue} ] `);
        console.log('\x1b[43m\x1b[30m%s\x1b[0m', ' ========================================= ');

        return res.status(201).json({
          success: true,
          message: 'Signup successful! Analyst account requires Admin approval via OTP.',
          requiresApproval: true,
          email: user.email
        });
      }

      res.status(201).json({
        success: true,
        data: {
          _id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          isActive: user.isActive,
          token: generateToken(user._id, user.tokenVersion)
        }
      });
    } else {
      res.status(400).json({ success: false, message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const verifySignupOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ success: false, message: 'Please provide email and OTP' });
    }

    const otpRecord = await Otp.findOne({ email, otp });
    
    if (!otpRecord) {
      return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Activate the analyst account
    user.isActive = true;
    await user.save();

    await Otp.deleteOne({ _id: otpRecord._id });

    res.json({
      success: true,
      message: 'Analyst account approved and activated!',
      data: {
        _id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        token: generateToken(user._id, user.tokenVersion)
      }
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email });

    if (user && (await bcrypt.compare(password, user.password))) {
      // Check if deleted
      if (user.isDeleted) {
        return res.status(403).json({ success: false, message: 'Account has been deleted.' });
      }

      // Check if active
      if (user.isActive === false) {
        return res.status(403).json({ success: false, message: 'User is inactive. Contact admin.' });
      }

      // Direct login for all roles (Admin OTP removed)
      await LoginAudit.create({
        userId: user._id,
        email: user.email,
        role: user.role,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent']
      });

      res.json({
        success: true,
        data: {
          _id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          isActive: user.isActive,
          token: generateToken(user._id, user.tokenVersion)
        }
      });
    } else {
      res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ success: false, message: 'Please provide email and OTP' });
    }

    const otpRecord = await Otp.findOne({ email, otp });
    
    if (!otpRecord) {
      return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    await Otp.deleteOne({ _id: otpRecord._id });

    // Admin login - Success
    await LoginAudit.create({
      userId: user._id,
      email: user.email,
      role: user.role,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });

    res.json({
      success: true,
      data: {
        _id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        token: generateToken(user._id, user.tokenVersion)
      }
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const logoutAll = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Increment tokenVersion to invalidate all existing tokens
    user.tokenVersion += 1;
    await user.save();

    res.status(200).json({ success: true, message: 'Successfully logged out of all devices' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  registerUser,
  loginUser,
  verifyOtp,
  verifySignupOtp,
  logoutAll
};
