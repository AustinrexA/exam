const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const authController = require('../controllers/authController');

// Auth routes
router.post('/auth/login', authController.login);
router.post('/auth/signup', authController.signup);
router.post('/auth/forgot-password', authController.forgotPassword);

// Route to execute an action from the modal
router.post('/execute-task', taskController.executeAction);

// Route to execute service actions
router.post('/manage-service', taskController.manageService);

// Route to fetch recent tasks (optional, if you want to display them in the output section)
router.get('/tasks', taskController.getTasks);

module.exports = router;
