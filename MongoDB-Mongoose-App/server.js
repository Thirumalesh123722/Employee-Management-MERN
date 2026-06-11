const express = require('express');
const path = require('path');
const dotenv = require('dotenv');

const connectDB = require('./config/db');
dotenv.config();
connectDB();
const app = express();
app.use(express.json());

app.use(express.static(path.join(__dirname, 'public'), { index: 'index.html' }));
app.use('/api/employees', require('./routes/employeeRoutes'));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});                