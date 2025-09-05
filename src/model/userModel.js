const mongoose = require('mongoose');
const validator = require('validator');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const userSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: [true, 'please input your first name'],
    trim: true,
  },
  lastName: {
    type: String,
    required: [true, 'please input your last name'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Please provide your email'],
    trim: true,
    validate: [validator.isEmail, 'please provide a valid email address'],
  },
  role: {
    type: String,
    enum: ['user', 'admin', 'moderator'],
    default: 'user',
  },
  passwordResetToken: String,
  passwordResetExpires: Date,

  password: {
    type: String,
    required: [true, 'please input your password'],
    minlength: 9,
    trim: true,
    select: false,
  },
  passwordConfirm: {
    type: String,
    required: [true, 'please confirm your password'],
    trim: true,
    minlength: 9,
    validate: {
      //this works only on SAVE and CREATE
      validator: function (el) {
        return el === this.password;
      },
      message: 'Password are not the same',
    },
  },
  passwordChangedAt: {
    type: Date,
  },
});

userSchema.pre('save', async function (next) {
  //runs if password was modified
  if (!this.isModified('password')) return next();

  //hash password
  this.password = await bcrypt.hash(this.password, 12);

  //hiding the passwordConfirm field
  this.passwordConfirm = undefined;

  next();
});

userSchema.pre('save', function (next) {
  //runs is password was modified
  if (!this.isModified('password') || this.isNew) return next();

  //setting a date which the password was changed
  this.passwordChangedAt = Date.now() - 1000;
  next();
});

//instance method
userSchema.methods.correctPassword = async function (
  candidatePassword,
  userPassword,
) {
  //matching or comparing req.body.password to the DB password

  return await bcrypt.compare(candidatePassword, userPassword);
};

userSchema.methods.changedPasswordAfter = function (JWTTimestamp) {
  if (this.passwordChangedAt) {
    const changedTimestamp = parseInt(
      this.passwordChangedAt.getTime() / 1000,
      10,
    );

    return JWTTimestamp < changedTimestamp;
  }
  //false means not changed
  return false;
};

userSchema.methods.createPasswordResetToken = function () {
  //Generating token using cryto module
  const resetToken = crypto.randomBytes(32).toString('hex');

  this.passwordResetToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');

  this.passwordResetExpires = Date.now() + 10 * 60 * 1000;

  return resetToken;
};

const User = mongoose.model('User', userSchema);

module.exports = User;
