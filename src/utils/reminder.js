const cron = require('node-cron');
const Task = require('../model/taskmodel');
const sendEmail = require('../utils/email');

cron.schedule('0 8 * * *', async () => {
  console.log('checking for task ');

  const now = new Date();
  const in24hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);

  //setting time to 24hrs
  in24hours.setHours(8, 0, 0, 0);

  console.log(now);
  console.log(in24hours);

  const taskDueSoon = await Task.find({
    dueDate: { $gte: now, $lte: in24hours },
    completed: false,
    reminderSent: false,
  })
    .populate({
      path: 'assignedBy',
      select: 'firstName',
    })
    .populate({
      path: 'assignedTo',
      select: 'firstName email',
    });

  if (taskDueSoon.length > 0) {
    taskDueSoon.forEach(async (task) => {
      try {
        if (task.assignedBy) {
          await sendEmail({
            email: task.assignedTo.email,
            subject: `${task.assignedTo.firstName} up!! Your assigned task is approaching its due date`,
            message: `Hi ${task.assignedTo.firstName} ,your task "${task.title}" asssigned by ${task.assignedBy.firstName} is due by ${task.dueDate}`,
          });
          (task.reminderSent = true), await task.save();
        } else {
          await sendEmail({
            email: task.user.email,
            subject: `${task.user.firstName} Your Task Reminder`,
            message: `Hi ${task.user.firstName} ,your task "${task.title}" is due by ${task.dueDate}`,
          });
          (task.reminderSent = true), await task.save();
        }
      } catch (err) {
        console.log('failed to send reminder for task');
        console.log(err);
      }
    });
  }
});
