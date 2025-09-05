const dotenv = require('dotenv');

dotenv.config();

const config = {
  port: process.env.PORT,
  env: process.env.NODE_ENV,
  databaseUrl: process.env.DATABASE_URL,
};

exports.config = config;
