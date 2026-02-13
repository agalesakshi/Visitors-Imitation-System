const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');

// Load environment variables
dotenv.config();

const authRoutes = require('./routes/Routes');         // Login/Register routes
const adminRoutes = require('./Routes/adminRoutes');   // Admin routes
// const employeeRoutes = require('./routes/employeeRoutes')
const employeeRoutes = require('./routes/employeeRoutes');
const supervisorRoutes = require('./routes/supervisorRoutes'); // Supervisor routes




const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/employee', employeeRoutes);
app.use('/api/supervisor', supervisorRoutes);
// app.use('/api/employee', employeeRoutes); // ✅ Make sure this is included

// Default route
app.get('/', (req, res) => {
  res.send('✅ Visitor Intimation System API is running');
});

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => {
  console.log('✅ Connected to MongoDB');
  const PORT = process.env.PORT || 8000;
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
})
.catch((err) => {
  console.error('❌ MongoDB connection error:', err.message);
});
