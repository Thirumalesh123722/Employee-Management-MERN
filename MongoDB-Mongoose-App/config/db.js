const mongoose = require('mongoose');
const dns = require('dns');

const connectDB = async () => {
    try {
        if (process.env.MONGO_URI?.startsWith('mongodb+srv://')) {
            dns.setServers(['8.8.8.8']);
        }

        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected Successfully Thirumalesh');
    } catch (err) {
        console.error(err.message);
        process.exit(1);
    }

};

module.exports = connectDB;