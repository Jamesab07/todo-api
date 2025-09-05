//const express = require('express');
const { config } = require('./src/config/index');
const { connectDB } = require('./src/config/database');

const app = require('./app');

connectDB();

const port = config.port || 2017;

app.listen(port, () => {
  console.log(`App listening on port ${port}`);
});
