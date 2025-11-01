// Install necessary package: npm install express cors
const express = require('express');
const cors = require('cors'); // Essential for production web/mobile app access
const districtRoutes = require('./routes/districtRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors()); // Allow cross-origin requests from your frontend
app.use(express.json()); // To parse incoming JSON requests

// Routes
app.use('/api/v1/district', districtRoutes);

// Simple health check endpoint
app.get('/api/v1/health', (req, res) => {
    res.json({ status: 'API is operational' });
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});