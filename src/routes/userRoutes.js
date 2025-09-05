const express = require('express');
const authController = require('../controller/authController');
const userController = require('../controller/userController');
const advancedAPIfeatures = require('../middleware/advancedAPIfeatures');
const user = require('../model/userModel');

const router = express.Router();

router.use(authController.protect);

router.use(authController.restrictTo('admin', 'moderator'));

router.post('/assignTask', userController.assignTaskToUser);

router
  .route('/')
  .get(advancedAPIfeatures(user), userController.getAllUsers)
  .post(userController.createUser);

router
  .route('/:id')
  .get(userController.getUser)
  .delete(authController.restrictTo('admin'), userController.deleteUser);

module.exports = router;
