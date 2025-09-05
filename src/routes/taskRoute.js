const express = require('express');
const taskController = require('../controller/taskController');
const task = require('../model/taskmodel');
const advancedAPIfeatures = require('../middleware/advancedAPIfeatures');
const authController = require('../controller/authController');

const router = express.Router();
router.use(authController.protect);

router
  .route('/')
  .get(advancedAPIfeatures(task), taskController.getAllTask)
  .post(taskController.createTask);

router.patch('/:id/complete', taskController.markTaskAsComplete);
router
  .route('/:id')
  .get(taskController.getOneTask)
  .patch(taskController.updateTask)
  .delete(taskController.deleteTask);
module.exports = router;
