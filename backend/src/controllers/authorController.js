const db = require('../config/db');

const authorController = {

    // Get author by ID
    getAuthorById: async (req, res) => {
        try {
            const { id } = req.params;
            const [rows] = await db.query(`
                SELECT * FROM authors WHERE id = ?
            `, [id]);
            
            if (rows.length === 0) {
                return res.status(404).json({ message: 'Author not found' });
            }
            
            res.json(rows[0]);
        } catch (error) {
            console.error('Error fetching author:', error);
            res.status(500).json({ message: 'Error fetching author' });
        }
    },

    // Update createAuthor to handle books
    createAuthor: async (req, res) => {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();
            
            const { author_name, phone, email, notes, books } = req.body;
            
            // Insert author
            const [authorResult] = await connection.query(`
                INSERT INTO authors (author_name, phone, email, notes)
                VALUES (?, ?, ?, ?)
            `, [author_name, phone, email, notes]);
            
            const authorId = authorResult.insertId;
            
            // Insert books
            if (books && books.length > 0) {
                for (const book of books) {
                    await connection.query(`
                        INSERT INTO books (author_id, book_title, genre, word_count, submission_date, notes)
                        VALUES (?, ?, ?, ?, ?, ?)
                    `, [authorId, book.book_title, book.genre, book.word_count, book.submission_date, book.notes]);
                }
            }
            
            await connection.commit();
            
            const [newAuthor] = await connection.query(`
                SELECT * FROM authors WHERE id = ?
            `, [authorId]);
            
            const [authorBooks] = await connection.query(`
                SELECT * FROM books WHERE author_id = ?
            `, [authorId]);
            
            res.status(201).json({
                ...newAuthor[0],
                books: authorBooks
            });
        } catch (error) {
            await connection.rollback();
            console.error('Error creating author:', error);
            res.status(500).json({ message: 'Error creating author' });
        } finally {
            connection.release();
        }
    },

    // Update get all authors to include books
    getAllAuthors: async (req, res) => {
        try {
            const [authors] = await db.query(`
                SELECT * FROM authors 
                ORDER BY created_at DESC
            `);
            
            // Get books for each author
            for (let author of authors) {
                const [books] = await db.query(`
                    SELECT * FROM books WHERE author_id = ?
                `, [author.id]);
                author.books = books;
            }
            
            res.json(authors);
        } catch (error) {
            console.error('Error fetching authors:', error);
            res.status(500).json({ message: 'Error fetching authors' });
        }
    },

    // Update author
    updateAuthor: async (req, res) => {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();
            
            const { id } = req.params;
            const { author_name, phone, email, notes, books } = req.body;
            
            // Update author details
            const [result] = await connection.query(`
                UPDATE authors 
                SET author_name = ?, phone = ?, email = ?, notes = ?
                WHERE id = ?
            `, [author_name, phone, email, notes, id]);
            
            if (result.affectedRows === 0) {
                await connection.rollback();
                return res.status(404).json({ message: 'Author not found' });
            }
            
            // Handle books if provided
            if (books && books.length > 0) {
                // Get existing book IDs for this author
                const [existingBooks] = await connection.query(`
                    SELECT id FROM books WHERE author_id = ?
                `, [id]);
                
                const existingBookIds = existingBooks.map(b => b.id);
                const updatedBookIds = books.filter(b => b.id && !isNaN(b.id)).map(b => parseInt(b.id));
                
                // Delete books that were removed
                const booksToDelete = existingBookIds.filter(bId => !updatedBookIds.includes(bId));
                if (booksToDelete.length > 0) {
                    await connection.query(`
                        DELETE FROM books WHERE id IN (?)
                    `, [booksToDelete]);
                }
                
                // Update or insert books
                for (const book of books) {
                    if (book.id && !isNaN(book.id) && existingBookIds.includes(parseInt(book.id))) {
                        // Update existing book
                        await connection.query(`
                            UPDATE books 
                            SET book_title = ?, genre = ?, word_count = ?, submission_date = ?, notes = ?
                            WHERE id = ? AND author_id = ?
                        `, [book.book_title, book.genre, book.word_count, book.submission_date, book.notes, book.id, id]);
                    } else {
                        // Insert new book
                        await connection.query(`
                            INSERT INTO books (author_id, book_title, genre, word_count, submission_date, notes)
                            VALUES (?, ?, ?, ?, ?, ?)
                        `, [id, book.book_title, book.genre, book.word_count, book.submission_date, book.notes]);
                    }
                }
            }
            
            await connection.commit();
            
            // Return updated author with books
            const [updatedAuthor] = await connection.query(`
                SELECT * FROM authors WHERE id = ?
            `, [id]);
            
            const [authorBooks] = await connection.query(`
                SELECT * FROM books WHERE author_id = ? ORDER BY created_at DESC
            `, [id]);
            
            res.json({
                ...updatedAuthor[0],
                books: authorBooks
            });
            
        } catch (error) {
            await connection.rollback();
            console.error('Error updating author:', error);
            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ message: 'Email already exists' });
            }
            res.status(500).json({ message: 'Error updating author' });
        } finally {
            connection.release();
        }
    },

    // Delete author
    deleteAuthor: async (req, res) => {
        try {
            const { id } = req.params;
            
            const [result] = await db.query('DELETE FROM authors WHERE id = ?', [id]);
            
            if (result.affectedRows === 0) {
                return res.status(404).json({ message: 'Author not found' });
            }
            
            res.json({ message: 'Author deleted successfully' });
        } catch (error) {
            console.error('Error deleting author:', error);
            res.status(500).json({ message: 'Error deleting author' });
        }
    },

    // Get author's services
    getAuthorServices: async (req, res) => {
        try {
            const { id } = req.params;
            
            const [rows] = await db.query(`
                SELECT 
                    asv.*,
                    s.service_name,
                    s.description as service_description
                FROM author_services asv
                JOIN services s ON asv.service_id = s.id
                WHERE asv.author_id = ?
                ORDER BY asv.created_at DESC
            `, [id]);
            
            res.json(rows);
        } catch (error) {
            console.error('Error fetching author services:', error);
            res.status(500).json({ message: 'Error fetching author services' });
        }
    },

    // Get author's books
    getAuthorBooks: async (req, res) => {
        try {
            const { id } = req.params;
            
            const [books] = await db.query(`
                SELECT * FROM books 
                WHERE author_id = ?
                ORDER BY created_at DESC
            `, [id]);
            
            res.json(books);
        } catch (error) {
            console.error('Error fetching author books:', error);
            res.status(500).json({ message: 'Error fetching author books' });
        }
    }
};

module.exports = authorController;