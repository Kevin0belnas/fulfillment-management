const express = require('express')
const router = express.Router()
const authorController = require('../controllers/authorController')

router.get('/', authorController.getAllAuthors)
router.get('/:id', authorController.getAuthorById)
router.post('/', authorController.createAuthor)
router.put('/:id', authorController.updateAuthor)
router.delete('/:id', authorController.deleteAuthor)
router.get('/:id/services', authorController.getAuthorServices)
router.get('/:id/books', authorController.getAuthorBooks);

module.exports = router