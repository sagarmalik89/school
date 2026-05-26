/*
  Horizon Academy Website - Backend Express API Server
  Hosts static client files and manages secure JSON database transactions.
*/

const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, 'db.json');

// Middleware Config
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve Static Frontend Assets (root index.html, styles.css, app.js, and assets folders)
app.use(express.static(path.join(__dirname)));

// ==========================================
// Database Transaction Helpers
// ==========================================
const readDb = () => {
  try {
    if (!fs.existsSync(DB_PATH)) {
      throw new Error("Database file missing!");
    }
    const rawData = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(rawData);
  } catch (error) {
    console.error("DB Read Error:", error);
    return { users: {}, grades: {}, billing: {}, inquiries: [], payments: [] };
  }
};

const writeDb = (data) => {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error("DB Write Error:", error);
    return false;
  }
};

// ==========================================
// REST API Endpoints
// ==========================================

// 1. Enrollment Inquiry API
app.post('/api/inquiry', (req, res) => {
  const { parentName, email, phone, studentName, studentGrade, scheduleTour, comments } = req.body;

  // Basic Validation
  if (!parentName || !email || !phone || !studentName || !studentGrade) {
    return res.status(400).json({ 
      success: false, 
      message: "Required inquiry fields are missing. Please complete all asterisk-marked fields." 
    });
  }

  // Email format validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ 
      success: false, 
      message: "Please provide a valid email address structure." 
    });
  }

  const db = readDb();
  
  // Construct New Inquiry Record
  const newInquiry = {
    id: Date.now().toString(),
    parentName,
    email,
    phone,
    studentName,
    studentGrade,
    scheduleTour: scheduleTour === 'yes',
    comments: comments || "",
    timestamp: new Date().toISOString()
  };

  db.inquiries.push(newInquiry);
  
  if (writeDb(db)) {
    return res.status(201).json({
      success: true,
      message: "Admissions inquiry saved successfully!",
      data: newInquiry
    });
  } else {
    return res.status(500).json({
      success: false,
      message: "A database error occurred. Failed to persist inquiry."
    });
  }
});

// 2. Portal Login API
app.post('/api/portal/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ 
      success: false, 
      message: "Please enter both username and password credentials." 
    });
  }

  const db = readDb();
  const lowerUser = username.trim().toLowerCase();
  const lowerPass = password.trim().toLowerCase();

  const matchedUser = db.users[lowerUser];

  if (matchedUser && matchedUser.password === lowerPass) {
    // Strip password field before returning user profile for standard security
    const userProfile = { ...matchedUser };
    delete userProfile.password;

    return res.status(200).json({
      success: true,
      message: "Portal authorization successful!",
      user: userProfile
    });
  } else {
    return res.status(401).json({
      success: false,
      message: "Invalid credentials. Please enter 'student' or 'parent' in both fields."
    });
  }
});

// 3. Get Grades API
app.get('/api/portal/grades/:role', (req, res) => {
  const role = req.params.role.trim().toLowerCase();

  if (role !== 'student' && role !== 'parent') {
    return res.status(400).json({ 
      success: false, 
      message: "Invalid academic role category." 
    });
  }

  const db = readDb();
  const roleGrades = db.grades[role] || [];

  return res.status(200).json({
    success: true,
    grades: roleGrades
  });
});

// 4. Get Billing Ledger Dues API
app.get('/api/portal/billing/:role', (req, res) => {
  const role = req.params.role.trim().toLowerCase();

  if (role !== 'student' && role !== 'parent') {
    return res.status(400).json({ 
      success: false, 
      message: "Invalid academic role category." 
    });
  }

  const db = readDb();
  const userBilling = db.billing[role] || { outstanding: 0.00, details: "Settled" };

  return res.status(200).json({
    success: true,
    billing: userBilling
  });
});

// 5. Portal Checkout Payment API
app.post('/api/portal/pay', (req, res) => {
  const { cardNumber, expiry, cvv, amount, role } = req.body;

  if (!cardNumber || !expiry || !cvv || !amount || !role) {
    return res.status(400).json({
      success: false,
      message: "Required payment parameters are missing."
    });
  }

  const lowerRole = role.trim().toLowerCase();
  if (lowerRole !== 'parent') {
    return res.status(403).json({
      success: false,
      message: "Payment restricted. Direct portal clearance is restricted to Parent accounts."
    });
  }

  // Credit Card regex validations
  const cardRegex = /^\d{16}$/;
  const expiryRegex = /^\d{2}\/\d{2}$/;
  const cvvRegex = /^\d{3}$/;

  if (!cardRegex.test(cardNumber.replace(/\s/g, ''))) {
    return res.status(400).json({ success: false, message: "Please input a valid 16-digit credit card number." });
  }
  if (!expiryRegex.test(expiry)) {
    return res.status(400).json({ success: false, message: "Please input expiry date in standard MM/YY format." });
  }
  if (!cvvRegex.test(cvv)) {
    return res.status(400).json({ success: false, message: "Please input a valid 3-digit security CVV number." });
  }

  const db = readDb();
  
  if (!db.billing[lowerRole] || db.billing[lowerRole].outstanding <= 0) {
    return res.status(400).json({
      success: false,
      message: "You have no pending balance invoice to settle."
    });
  }

  const outstandingAmount = db.billing[lowerRole].outstanding;

  // Construct Payment Audit Record
  const newPayment = {
    id: Date.now().toString(),
    role: lowerRole,
    amountPaid: outstandingAmount,
    cardSuffix: cardNumber.slice(-4),
    timestamp: new Date().toISOString()
  };

  db.payments.push(newPayment);

  // Update billing status
  db.billing[lowerRole].outstanding = 0.00;
  db.billing[lowerRole].details = "Fully Paid & Settled";

  if (writeDb(db)) {
    return res.status(200).json({
      success: true,
      message: "Payment approved! Dues have been successfully cleared.",
      data: newPayment
    });
  } else {
    return res.status(500).json({
      success: false,
      message: "Database transaction failure while committing payment updates."
    });
  }
});

// Fallback: Send static index.html for undefined browser pages to support routing
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Start Server
app.listen(PORT, () => {
  console.log(`==========================================`);
  console.log(`🚀 Horizon Academy server running successfully!`);
  console.log(`➜  Web Application URL: http://localhost:${PORT}`);
  console.log(`==========================================`);
});
