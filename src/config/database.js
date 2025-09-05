const mongoose = require('mongoose');
const dotenv = require('dotenv');
const { config } = require('./index');

dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(config.databaseUrl);
    console.log('welcome from the database');
  } catch (err) {
    console.log(err);
    process.exit(1);
  }
};

exports.connectDB = connectDB;
