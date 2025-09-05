const jwt = require('jsonwebtoken');
const User = require('../model/userModel');
const { promisify } = require('util');
const AppError = require('../utils/appError');
const catchAsync = require('../middleware/catchAsync');
const sendEmail = require('../utils/email');
const crypto = require('crypto');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
const signRefreshToken = (id) =>
  jwt.sign({ id }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN,
  });

const createAndSendToken = (user, statusCode, res) => {
  const token = signToken(user._id);
  const refreshToken = signRefreshToken(user._id);

  res.status(statusCode).json({
    status: 'sucess',
    token,
    refreshToken,
    data: {
      user,
    },
  });
};

exports.register = catchAsync(async (req, res, next) => {
  const { firstName, lastName, email, password, passwordConfirm } = req.body;
  try {
    const newUser = await User.create({
      firstName,
      lastName,
      email,
      password,
      passwordConfirm,
    });

    res.status(201).json({
      status: true,
      data: {
        user: newUser,
      },
    });
    next();
  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
});

exports.login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new AppError('please provide an email and password', 400));
  }

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    return next(new AppError('incorrect email or password', 401));
  }

  const hashedPass = await user.correctPassword(password, user.password);

  if (!hashedPass) {
    return next(new AppError('incorrect email or password', 401));
  }

  createAndSendToken(user, 200, res);
});

exports.protect = catchAsync(async (req, res, next) => {
  //1)GETTING TOKEN AND CHECKING IF ITS THERE
  let token;
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
    //console.log(token);
    // } else if (req.cookies.jwt) {
    //   token = req.cookies.jwt;
  }
  console.log(req.headers.authorization);

  if (!token) {
    return next(
      new AppError('You are not logged in..please log in to get access', 401),
    );
  }

  try {
    //2)verifying the token
    const decoded = await promisify(jwt.verify)(token, process.env.JWT_SECRET);

    //3)check if user still exist
    const currentUser = await User.findById(decoded.id);

    if (!currentUser) {
      return next(
        new AppError('The user belonging to this token no longer exist', 401),
      );
    }
    //check if the user recently changed their password
    if (currentUser.changedPasswordAfter(decoded.iat)) {
      return next(new AppError('user recently changed password'));
    }

    //GRANT ACCESS TO PROTECTED ROUTE
    req.user = currentUser;

    next();
  } catch (err) {
    return next(new AppError('invalid token or token verification fails', 401));
  }
});
exports.restrictTo =
  (...roles) =>
  (req, res, next) => {
    //roles is admin and user.....default is user
    if (!roles.includes(req.user.role)) {
      return next(
        new AppError(
          `The role ${req.user.role} is not authorized to perform this action`,
          403,
        ),
      );
    }
    next();
  };

exports.forgotPassword = catchAsync(async (req, res, next) => {
  //1)Get user based on email
  const user = await User.findOne({ email: req.body.email });

  if (!user) {
    return next(new AppError('There is no user with this email', 404));
  }

  //generate the token
  const resetToken = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false });

  // create a ResetUrl
  const resetUrl = `${req.protocol}://${req.get('host')}/todo/v1/auth/resetPassword/${resetToken}`;

  const message = `You are receiving this email because you (or someone else) has requested for a password reset.
  Please make a PATCH request to: \n ${resetUrl}.\nIf you did not forget your password, please ignore this email!`;

  try {
    sendEmail({
      email: user.email,
      subject: 'Password reset token',
      message,
    });
    return res.status(200).json({
      success: true,
      data: 'Reset token sent',
    });
  } catch (err) {
    console.log(err);
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;

    await user.save({ validateBeforeSave: false });

    return next(
      new AppError(
        'There was an error sending the email..Try again later',
        500,
      ),
    );
  }
});

exports.resetPassword = catchAsync(async (req, res, next) => {
  //Get user based on token
  try {
    const hashedToken = crypto
      .createHash('sha256')
      .update(req.params.resettoken)
      .digest('hex');

    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() },
    });

    if (!user) {
      return next(new AppError('Token is invalid or has expired', 400));
    }

    //if token has not expired or valid...Therefore there is a user
    user.password = req.body.password;
    user.passwordConfirm = req.body.passwordConfirm;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    console.log(user);
    await user.save();

    createAndSendToken(user, 200, res);
  } catch (err) {
    console.log(err);
    return next(
      new AppError(
        'There was an error reseting your paswword...please try again',
        400,
      ),
    );
  }
});

exports.updatePassword = catchAsync(async (req, res, next) => {
  //Get user from collection
  const user = await User.findById(req.user.id).select('+password');

  //2)CHECK IF POSTED PASSWPRD IS CORRECT
  if (!(await user.correctPassword(req.body.passwordCurrent, user.password))) {
    return next(new AppError('Wrong password', 401));
  }
  console.log(user);

  //If so ,update the password
  user.password = req.body.newPassword;
  user.passwordConfirm = req.body.newPasswordConfirm;

  await user.save();

  createAndSendToken(user, 200, res);
});
