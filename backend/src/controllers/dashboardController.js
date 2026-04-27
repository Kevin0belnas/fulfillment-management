const db = require('../config/db');

const dashboardController = {
    getStats: async (req, res) => {
        try {
            // Total authors
            const [authorCount] = await db.query(`
                SELECT COUNT(*) as total FROM authors
            `);
            
            // Total services
            const [serviceCount] = await db.query(`
                SELECT COUNT(*) as total FROM services WHERE is_active = TRUE
            `);
            
            // Status counts
            const [statusCounts] = await db.query(`
                SELECT 
                    status,
                    COUNT(*) as count
                FROM author_services
                GROUP BY status
            `);
            
            // Pending count
            const [pendingCount] = await db.query(`
                SELECT COUNT(*) as count FROM author_services WHERE status = 'pending'
            `);
            
            // Fulfilled count
            const [fulfilledCount] = await db.query(`
                SELECT COUNT(*) as count FROM author_services WHERE status = 'fulfilled'
            `);
            
            res.json({
                totalAuthors: authorCount[0].total,
                totalServices: serviceCount[0].total,
                statusCounts: statusCounts,
                pendingCount: pendingCount[0].count,
                fulfilledCount: fulfilledCount[0].count
            });
        } catch (error) {
            console.error('Error fetching dashboard stats:', error);
            res.status(500).json({ message: 'Error fetching dashboard stats' });
        }
    },

    getRecentActivities: async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                sh.*,
                a.author_name,
                a.id as author_id,
                s.service_name,
                s.id as service_id,
                asv.id as author_service_id
            FROM status_history sh
            JOIN author_services asv ON sh.author_service_id = asv.id
            JOIN authors a ON asv.author_id = a.id
            JOIN services s ON asv.service_id = s.id
            ORDER BY sh.changed_at DESC
            LIMIT 20
        `);
        
        res.json(rows);
    } catch (error) {
        console.error('Error fetching recent activities:', error);
        res.status(500).json({ message: 'Error fetching recent activities' });
    }
}
};

module.exports = dashboardController;