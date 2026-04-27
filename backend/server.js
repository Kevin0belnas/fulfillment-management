const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(cors({
    origin: [
        'http://localhost:5173',
        'http://localhost:3000',
        /^http:\/\/192\.168\.\d+\.\d+:\d+$/,  // Allow LAN IPs (192.168.x.x)
        /^http:\/\/10\.\d+\.\d+\.\d+:\d+$/,    // Allow LAN IPs (10.x.x.x)
    ],
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Routes
app.use('/api/authors', require('./src/routes/authorRoutes'));
app.use('/api/services', require('./src/routes/serviceRoutes'));
app.use('/api/author-services', require('./src/routes/authorServiceRoutes'));
app.use('/api/custom-fields', require('./src/routes/customFieldRoutes'));
app.use('/api/dashboard', require('./src/routes/dashboardRoutes'));
app.use('/api/books', require('./src/routes/bookRoutes'));
// Add this with other routes
app.use('/api/auth', require('./src/routes/authRoutes'));

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date() });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.status || 500).json({
        message: err.message || 'Something went wrong!',
        error: process.env.NODE_ENV === 'development' ? err.message : {}
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ message: 'Route not found' });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});