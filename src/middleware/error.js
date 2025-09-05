const AppError = require('../utils/appError');

const errorHandler = (error, req, res, next) => {
  if (process.env.NODE_ENV === 'development') {
    let err = { ...error };
    err.message = error.message;

    if (error.name === 'JsonWebTokenError') {
      new AppError('Invalid token...please login again', 401);
    }
    if (error.name === 'TokenExpiredError') {
      new AppError('Your token has expired...please login again', 401);
    }
    console.log(err.message);

    // Handles Mongoose bad ObjectId
    if (error.name === 'CastError') {
      const message = `Resource with Id ${error.value} not found`;
      err = new AppError(message, 404);
    }

    // Handles Mongoose bad ObjectId
    if (error.code === 11000) {
      const message = 'Duplicate value entered';
      err = new AppError(message, 400);
    }

    // Mongoose Validation error
    if (error.name === 'ValidationError') {
      const message = Object.values(error.errors).map((val) => val.message);
      err = new AppError(message, 400);
    }

    return res.status(err.statusCode || 500).json({
      error: err.message || 'Server Error!',
    });
  }
};

module.exports = errorHandler;
