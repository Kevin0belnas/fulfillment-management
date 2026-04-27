const express = require('express');
const router = express.Router();
const customFieldController = require('../controllers/customFieldController');

// Author custom fields
router.get('/authors', customFieldController.getAuthorCustomFields);
router.post('/authors', customFieldController.createAuthorCustomField);

// Service custom fields
router.get('/services', customFieldController.getServiceCustomFields);
router.post('/services', customFieldController.createServiceCustomField);

// Custom field values
router.post('/values', customFieldController.createOrUpdateValue);
router.get('/values/:authorServiceId', customFieldController.getValuesByAuthorService);

// Add this line with the other routes
router.delete('/services/:id', customFieldController.deleteServiceCustomField);
module.exports = router;