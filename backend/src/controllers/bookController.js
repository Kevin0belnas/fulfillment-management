const db = require('../config/db');

const bookController = {
    // Get all books by author ID
    getBooksByAuthor: async (req, res) => {
        try {
            const { authorId } = req.params;
            
            const [books] = await db.query(`
                SELECT * FROM books 
                WHERE author_id = ?
                ORDER BY created_at DESC
            `, [authorId]);
            
            res.json(books);
        } catch (error) {
            console.error('Error fetching author books:', error);
            res.status(500).json({ message: 'Error fetching author books' });
        }
    },

    // Get all services for a specific book
    getBookServices: async (req, res) => {
        try {
            const { bookId } = req.params;
            
            const [services] = await db.query(`
                SELECT 
                    asv.*,
                    a.author_name,
                    a.email,
                    b.book_title,
                    s.service_name,
                    s.description as service_description
                FROM author_services asv
                JOIN authors a ON asv.author_id = a.id
                JOIN books b ON asv.book_id = b.id
                JOIN services s ON asv.service_id = s.id
                WHERE asv.book_id = ?
                ORDER BY asv.created_at DESC
            `, [bookId]);
            
            res.json(services);
        } catch (error) {
            console.error('Error fetching book services:', error);
            res.status(500).json({ message: 'Error fetching book services' });
        }
    },

    // Get single book by ID
    getBookById: async (req, res) => {
        try {
            const { id } = req.params;
            
            const [books] = await db.query(`
                SELECT b.*, a.author_name, a.email
                FROM books b
                JOIN authors a ON b.author_id = a.id
                WHERE b.id = ?
            `, [id]);
            
            if (books.length === 0) {
                return res.status(404).json({ message: 'Book not found' });
            }
            
            res.json(books[0]);
        } catch (error) {
            console.error('Error fetching book:', error);
            res.status(500).json({ message: 'Error fetching book' });
        }
    },

    // Create new book
    createBook: async (req, res) => {
        try {
            const { author_id, book_title, genre, word_count, submission_date, notes } = req.body;
            
            const [result] = await db.query(`
                INSERT INTO books (author_id, book_title, genre, word_count, submission_date, notes)
                VALUES (?, ?, ?, ?, ?, ?)
            `, [author_id, book_title, genre, word_count, submission_date, notes]);
            
            const [newBook] = await db.query(`
                SELECT b.*, a.author_name 
                FROM books b
                JOIN authors a ON b.author_id = a.id
                WHERE b.id = ?
            `, [result.insertId]);
            
            res.status(201).json(newBook[0]);
        } catch (error) {
            console.error('Error creating book:', error);
            res.status(500).json({ message: 'Error creating book' });
        }
    },

    // Update book
    updateBook: async (req, res) => {
        try {
            const { id } = req.params;
            const { book_title, genre, word_count, submission_date, notes } = req.body;
            
            const [result] = await db.query(`
                UPDATE books 
                SET book_title = ?, genre = ?, word_count = ?, submission_date = ?, notes = ?
                WHERE id = ?
            `, [book_title, genre, word_count, submission_date, notes, id]);
            
            if (result.affectedRows === 0) {
                return res.status(404).json({ message: 'Book not found' });
            }
            
            const [updatedBook] = await db.query(`
                SELECT b.*, a.author_name 
                FROM books b
                JOIN authors a ON b.author_id = a.id
                WHERE b.id = ?
            `, [id]);
            
            res.json(updatedBook[0]);
        } catch (error) {
            console.error('Error updating book:', error);
            res.status(500).json({ message: 'Error updating book' });
        }
    },

    // Delete book
    deleteBook: async (req, res) => {
        try {
            const { id } = req.params;
            
            const [result] = await db.query('DELETE FROM books WHERE id = ?', [id]);
            
            if (result.affectedRows === 0) {
                return res.status(404).json({ message: 'Book not found' });
            }
            
            res.json({ message: 'Book deleted successfully' });
        } catch (error) {
            console.error('Error deleting book:', error);
            res.status(500).json({ message: 'Error deleting book' });
        }
    },

    // Get all books
    getAllBooks: async (req, res) => {
        try {
            const [books] = await db.query(`
                SELECT b.*, a.author_name, a.email
                FROM books b
                JOIN authors a ON b.author_id = a.id
                ORDER BY b.created_at DESC
            `);
            
            res.json(books);
        } catch (error) {
            console.error('Error fetching books:', error);
            res.status(500).json({ message: 'Error fetching books' });
        }
    }
};

module.exports = bookController;