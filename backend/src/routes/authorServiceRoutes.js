const express = require('express');
const router = express.Router();
const authorServiceController = require('../controllers/authorServiceController');

// Get all assignments for a specific service
router.get('/service/:serviceId', authorServiceController.getByServiceId);

// Get by status
router.get('/status/:status', authorServiceController.getByStatus);

// General CRUD routes
router.get('/', authorServiceController.getAllAuthorServices);
router.get('/:id', authorServiceController.getAuthorServiceById);
router.post('/', authorServiceController.createAuthorService);
router.put('/:id', authorServiceController.updateAuthorService);
router.patch('/:id/status', authorServiceController.updateStatus);
router.delete('/:id', authorServiceController.deleteAuthorService);

module.exports = router;