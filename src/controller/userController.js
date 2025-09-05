const User = require('../model/userModel');
const Task = require('../model/taskmodel');

const catchAsync = require('../middleware/catchAsync');
const AppError = require('../utils/appError');

exports.createUser = catchAsync(async (req, res, next) => {
  const user = await User.create(req.body);

  res.status(201).json({
    success: true,
    data: user,
  });
  next();
});

exports.updateUser = catchAsync(async (req, res, next) => {
  const updatedUser = await User.findByIdAndUpdate(req.params.id, res.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    data: updatedUser,
  });
});

exports.deleteUser = catchAsync(async (req, res, next) => {
  await User.findByIdAndDelete(req.params.id);

  res.status(204).json({
    success: true,
    data: null,
  });
});

exports.getUser = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.params.id);

  res.status(200).json({
    success: true,
    data: user,
  });
});

exports.getAllUsers = catchAsync(async (req, res, next) => {
  res.status(200).json(res.advancedAPIfeatures);
});

exports.assignTaskToUser = catchAsync(async (req, res, next) => {
  try {
    const newTask = await Task.create({
      title: req.body.title,
      priority: req.body.priority,
      dueDate: req.body.dueDate,

      assignedTo: req.body.assignedTo,
      assignedBy: req.user.id,
    });

    if (
      newTask.assignedTo.toString() !== req.user.id &&
      req.user.role !== 'admin' &&
      req.user.role !== 'moderator'
    ) {
      return next(
        new AppError('You do not have permission to perform this action', 403),
      );
    }

    res.status(201).json({
      status: 'success',
      data: {
        task: newTask,
      },
    });
    next();
  } catch (err) {
    res.status(400).json({
      status: 'fail',
      message: err,
    });
  }
});
