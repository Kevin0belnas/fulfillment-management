const db = require('../config/db');

const serviceController = {
    // Get all services
    getAllServices: async (req, res) => {
        try {
            const [rows] = await db.query(`
                SELECT * FROM services 
                WHERE is_active = TRUE
                ORDER BY service_name
            `);
            res.json(rows);
        } catch (error) {
            console.error('Error fetching services:', error);
            res.status(500).json({ message: 'Error fetching services' });
        }
    },

    // Get service by ID
    getServiceById: async (req, res) => {
        try {
            const { id } = req.params;
            const [rows] = await db.query(`
                SELECT * FROM services WHERE id = ?
            `, [id]);
            
            if (rows.length === 0) {
                return res.status(404).json({ message: 'Service not found' });
            }
            
            res.json(rows[0]);
        } catch (error) {
            console.error('Error fetching service:', error);
            res.status(500).json({ message: 'Error fetching service' });
        }
    },

    // Create new service
    createService: async (req, res) => {
        try {
            const { service_name, description, is_active = true } = req.body;
            
            const [result] = await db.query(`
                INSERT INTO services (service_name, description, is_active)
                VALUES (?, ?, ?)
            `, [service_name, description, is_active]);
            
            const [newService] = await db.query(`
                SELECT * FROM services WHERE id = ?
            `, [result.insertId]);
            
            res.status(201).json(newService[0]);
        } catch (error) {
            console.error('Error creating service:', error);
            res.status(500).json({ message: 'Error creating service' });
        }
    },

    // Update service
    updateService: async (req, res) => {
        try {
            const { id } = req.params;
            const { service_name, description, is_active } = req.body;
            
            const [result] = await db.query(`
                UPDATE services 
                SET service_name = ?, description = ?, is_active = ?
                WHERE id = ?
            `, [service_name, description, is_active, id]);
            
            if (result.affectedRows === 0) {
                return res.status(404).json({ message: 'Service not found' });
            }
            
            const [updatedService] = await db.query(`
                SELECT * FROM services WHERE id = ?
            `, [id]);
            
            res.json(updatedService[0]);
        } catch (error) {
            console.error('Error updating service:', error);
            res.status(500).json({ message: 'Error updating service' });
        }
    },

    // Delete service (soft delete by setting is_active = false)
    deleteService: async (req, res) => {
        try {
            const { id } = req.params;
            
            const [result] = await db.query(`
                UPDATE services SET is_active = FALSE WHERE id = ?
            `, [id]);
            
            if (result.affectedRows === 0) {
                return res.status(404).json({ message: 'Service not found' });
            }
            
            res.json({ message: 'Service deleted successfully' });
        } catch (error) {
            console.error('Error deleting service:', error);
            res.status(500).json({ message: 'Error deleting service' });
        }
    }
};

module.exports = serviceController;