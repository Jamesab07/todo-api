const Task = require('../model/taskmodel');
const AppError = require('../utils/appError');
const catchAsync = require('../middleware/catchAsync');
//const advancedAPIfeatures = require('../middleware/advancedAPIfeatures');

exports.createTask = catchAsync(async (req, res, next) => {
  try {
    // console.log(req.body);
    const newTask = await Task.create({
      title: req.body.title,
      priority: req.body.priority,
      dueDate: req.body.dueDate,
      user: req.user.id,
    });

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

exports.getAllTask = catchAsync(async (req, res, next) => {
  const tasks = await Task.find({ isActive: true }).populate({
    path: 'user',
    select: 'firstName lastName',
  });
  //;

  res.status(200).json({
    status: 'success',
    result: tasks.length,
    data: {
      tasks,
    },
  });
});

exports.getOneTask = catchAsync(async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id).populate({
      path: 'user',
      select: 'firstName lastName role photo',
    });

    if (!task) {
      return next(new AppError('No task Found With This Id', 404));
    }

    res.status(200).json({
      status: 'success',
      data: {
        task,
      },
    });
  } catch (err) {
    res.status(404).json({
      status: 'fail',
      message: err,
    });
  }
  next();
});

exports.updateTask = catchAsync(async (req, res, next) => {
  try {
    const updateOne = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updateOne) {
      return next(new AppError('No task Found With This Id', 404));
    }
    res.status(200).json({
      status: 'success',
      data: {
        task: updateOne,
      },
    });
  } catch (err) {
    res.status(404).json({
      status: 'fail',
      message: err,
    });
  }
  next();
});

exports.markTaskAsComplete = catchAsync(async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    task.completed = true;
    await task.save();

    res.status(200).json({
      message: 'Task marked as complete',
      task,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

exports.deleteTask = catchAsync(async (req, res, next) => {
  try {
    const deleteOne = await Task.findByIdAndUpdate(req.params.id, {
      isActive: false,
    });

    if (!deleteOne) {
      return next(new AppError('No task Found With This Id', 404));
    }
    res.status(204).json({
      status: 'success',
      data: null,
    });
  } catch (err) {
    res.status(404).json({
      status: 'fail',
      message: err,
    });
  }
  next();
});
