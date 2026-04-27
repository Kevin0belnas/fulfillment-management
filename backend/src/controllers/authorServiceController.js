const db = require('../config/db');

const authorServiceController = {
    // Get all author services
    getAllAuthorServices: async (req, res) => {
        try {
            const [rows] = await db.query(`
                SELECT 
                    asv.*,
                    a.author_name,
                    a.email,
                    a.book_title,
                    s.service_name
                FROM author_services asv
                JOIN authors a ON asv.author_id = a.id
                JOIN services s ON asv.service_id = s.id
                ORDER BY asv.created_at DESC
            `);
            res.json(rows);
        } catch (error) {
            console.error('Error fetching author services:', error);
            res.status(500).json({ message: 'Error fetching author services' });
        }
    },

    // Get author service by ID
    getAuthorServiceById: async (req, res) => {
        try {
            const { id } = req.params;
            const [rows] = await db.query(`
                SELECT 
                    asv.*,
                    a.author_name,
                    a.email,
                    a.book_title,
                    s.service_name
                FROM author_services asv
                JOIN authors a ON asv.author_id = a.id
                JOIN services s ON asv.service_id = s.id
                WHERE asv.id = ?
            `, [id]);
            
            if (rows.length === 0) {
                return res.status(404).json({ message: 'Author service not found' });
            }
            
            res.json(rows[0]);
        } catch (error) {
            console.error('Error fetching author service:', error);
            res.status(500).json({ message: 'Error fetching author service' });
        }
    },

    // Create new author service
createAuthorService: async (req, res) => {
    try {
        const { 
            author_id,
            book_id,  // Make sure this is received
            service_id, 
            date_subscribed = null,
            status = 'pending',
            fulfillment_date = null,
            notes = null 
        } = req.body;
        
        // Validate book_id
        if (!book_id) {
            return res.status(400).json({ message: 'Book is required' });
        }
        
        const [result] = await db.query(`
            INSERT INTO author_services (author_id, book_id, service_id, date_subscribed, status, fulfillment_date, notes)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `, [author_id, book_id, service_id, date_subscribed, status, fulfillment_date, notes]);
        
        // Log status in history
        await db.query(`
            INSERT INTO status_history (author_service_id, new_status, notes)
            VALUES (?, ?, ?)
        `, [result.insertId, status, 'Initial status']);
        
        const [newAuthorService] = await db.query(`
            SELECT 
                asv.*,
                a.author_name,
                b.book_title,
                s.service_name
            FROM author_services asv
            JOIN authors a ON asv.author_id = a.id
            LEFT JOIN books b ON asv.book_id = b.id
            JOIN services s ON asv.service_id = s.id
            WHERE asv.id = ?
        `, [result.insertId]);
        
        res.status(201).json(newAuthorService[0]);
    } catch (error) {
        console.error('Error creating author service:', error);
        res.status(500).json({ message: 'Error creating author service' });
    }
},

    // Update author service
    updateAuthorService: async (req, res) => {
        try {
            const { id } = req.params;
            const { 
                author_id, 
                service_id, 
                price, 
                fulfillment_date, 
                notes 
            } = req.body;
            
            const [result] = await db.query(`
                UPDATE author_services 
                SET author_id = ?, service_id = ?, price = ?, 
                    fulfillment_date = ?, notes = ?
                WHERE id = ?
            `, [author_id, service_id, price, fulfillment_date, notes, id]);
            
            if (result.affectedRows === 0) {
                return res.status(404).json({ message: 'Author service not found' });
            }
            
            const [updatedAuthorService] = await db.query(`
                SELECT 
                    asv.*,
                    a.author_name,
                    s.service_name
                FROM author_services asv
                JOIN authors a ON asv.author_id = a.id
                JOIN services s ON asv.service_id = s.id
                WHERE asv.id = ?
            `, [id]);
            
            res.json(updatedAuthorService[0]);
        } catch (error) {
            console.error('Error updating author service:', error);
            res.status(500).json({ message: 'Error updating author service' });
        }
    },

    // Update status only
    updateStatus: async (req, res) => {
        try {
            const { id } = req.params;
            const { status, notes } = req.body;
            
            // Get current status
            const [current] = await db.query(`
                SELECT status FROM author_services WHERE id = ?
            `, [id]);
            
            if (current.length === 0) {
                return res.status(404).json({ message: 'Author service not found' });
            }
            
            const oldStatus = current[0].status;
            
            // Update status
            const [result] = await db.query(`
                UPDATE author_services 
                SET status = ?, 
                    fulfillment_date = IF(? = 'fulfilled', CURDATE(), fulfillment_date)
                WHERE id = ?
            `, [status, status, id]);
            
            // Log status change
            await db.query(`
                INSERT INTO status_history (author_service_id, old_status, new_status, notes)
                VALUES (?, ?, ?, ?)
            `, [id, oldStatus, status, notes]);
            
            const [updatedAuthorService] = await db.query(`
                SELECT 
                    asv.*,
                    a.author_name,
                    s.service_name
                FROM author_services asv
                JOIN authors a ON asv.author_id = a.id
                JOIN services s ON asv.service_id = s.id
                WHERE asv.id = ?
            `, [id]);
            
            res.json(updatedAuthorService[0]);
        } catch (error) {
            console.error('Error updating status:', error);
            res.status(500).json({ message: 'Error updating status' });
        }
    },

    // Delete author service
    deleteAuthorService: async (req, res) => {
        try {
            const { id } = req.params;
            
            const [result] = await db.query('DELETE FROM author_services WHERE id = ?', [id]);
            
            if (result.affectedRows === 0) {
                return res.status(404).json({ message: 'Author service not found' });
            }
            
            res.json({ message: 'Author service deleted successfully' });
        } catch (error) {
            console.error('Error deleting author service:', error);
            res.status(500).json({ message: 'Error deleting author service' });
        }
    },

    // Get by status
    getByStatus: async (req, res) => {
        try {
            const { status } = req.params;
            
            const [rows] = await db.query(`
                SELECT 
                    asv.*,
                    a.author_name,
                    a.email,
                    a.book_title,
                    s.service_name
                FROM author_services asv
                JOIN authors a ON asv.author_id = a.id
                JOIN services s ON asv.service_id = s.id
                WHERE asv.status = ?
                ORDER BY asv.created_at DESC
            `, [status]);
            
            res.json(rows);
        } catch (error) {
            console.error('Error fetching author services by status:', error);
            res.status(500).json({ message: 'Error fetching author services' });
        }
    },

    // Get all assignments for a specific service with pagination & filters
getByServiceId: async (req, res) => {
    try {
        const { serviceId } = req.params;
        const { 
            page = 1, 
            limit = 20, 
            search = '', 
            status = '',
            year = '',
            month = '' 
        } = req.query;
        
        const offset = (page - 1) * limit;
        
        // Build WHERE conditions
        let whereConditions = ['asv.service_id = ?'];
        let queryParams = [serviceId];
        
        // Search filter
        if (search) {
            whereConditions.push('(a.author_name LIKE ? OR b.book_title LIKE ? OR s.service_name LIKE ? OR asv.notes LIKE ?)');
            queryParams.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
        }
        
        // Status filter
        if (status) {
            whereConditions.push('asv.status = ?');
            queryParams.push(status);
        }
        
        // Year filter
        if (year) {
            whereConditions.push('YEAR(asv.date_subscribed) = ?');
            queryParams.push(year);
        }
        
        // Month filter (requires year)
        if (month && year) {
            whereConditions.push('MONTH(asv.date_subscribed) = ?');
            queryParams.push(month);
        }
        
        const whereClause = whereConditions.join(' AND ');
        
        // Get total count for pagination
        const [countResult] = await db.query(`
            SELECT COUNT(*) as total
            FROM author_services asv
            JOIN authors a ON asv.author_id = a.id
            LEFT JOIN books b ON asv.book_id = b.id
            JOIN services s ON asv.service_id = s.id
            WHERE ${whereClause}
        `, queryParams);
        
        const totalCount = countResult[0].total;
        
        // Get paginated data
        const [rows] = await db.query(`
            SELECT 
                asv.id,
                asv.author_id,
                asv.service_id,
                asv.book_id,
                asv.date_subscribed,
                asv.status,
                asv.fulfillment_date,
                asv.notes,
                a.author_name,
                a.email,
                a.phone,
                b.book_title,
                b.genre,
                b.word_count,
                s.service_name
            FROM author_services asv
            JOIN authors a ON asv.author_id = a.id
            LEFT JOIN books b ON asv.book_id = b.id
            JOIN services s ON asv.service_id = s.id
            WHERE ${whereClause}
            ORDER BY asv.created_at DESC
            LIMIT ? OFFSET ?
        `, [...queryParams, parseInt(limit), parseInt(offset)]);
        
        // Fetch custom values for each row
        for (let row of rows) {
            const [customValues] = await db.query(`
                SELECT 
                    cv.*,
                    cf.field_name,
                    cf.field_type
                FROM author_service_custom_values cv
                JOIN service_custom_fields cf ON cv.field_id = cf.id
                WHERE cv.author_service_id = ? AND cf.is_active = TRUE
            `, [row.id]);
            
            row.custom_values = {};
            customValues.forEach(cv => {
                const key = `custom_${cv.field_id}`;
                let actualValue = null;
                if (cv.field_type === 'text') actualValue = cv.value_text;
                else if (cv.field_type === 'number') actualValue = cv.value_number;
                else if (cv.field_type === 'date') actualValue = cv.value_date;
                else if (cv.field_type === 'boolean') actualValue = cv.value_boolean;
                row.custom_values[key] = actualValue;
            });
        }
        
        res.json({
            data: rows,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total: totalCount,
                totalPages: Math.ceil(totalCount / limit)
            }
        });
        
    } catch (error) {
        console.error('Error fetching service assignments:', error);
        res.status(500).json({ message: 'Error fetching service assignments' });
    }
}


};

module.exports = authorServiceController;