const db = require('../config/db');

const customFieldController = {
    // Get author custom fields
    getAuthorCustomFields: async (req, res) => {
        try {
            const [rows] = await db.query(`
                SELECT * FROM author_custom_fields 
                WHERE is_active = TRUE
                ORDER BY field_name
            `);
            res.json(rows);
        } catch (error) {
            console.error('Error fetching custom fields:', error);
            res.status(500).json({ message: 'Error fetching custom fields' });
        }
    },

    // Create author custom field
    createAuthorCustomField: async (req, res) => {
        try {
            const { field_name, field_type = 'text' } = req.body;
            
            const [result] = await db.query(`
                INSERT INTO author_custom_fields (field_name, field_type)
                VALUES (?, ?)
            `, [field_name, field_type]);
            
            const [newField] = await db.query(`
                SELECT * FROM author_custom_fields WHERE id = ?
            `, [result.insertId]);
            
            res.status(201).json(newField[0]);
        } catch (error) {
            console.error('Error creating custom field:', error);
            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ message: 'Field name already exists' });
            }
            res.status(500).json({ message: 'Error creating custom field' });
        }
    },

    // Get service custom fields
    getServiceCustomFields: async (req, res) => {
        try {
            const [rows] = await db.query(`
                SELECT * FROM service_custom_fields 
                WHERE is_active = TRUE
                ORDER BY field_name
            `);
            res.json(rows);
        } catch (error) {
            console.error('Error fetching custom fields:', error);
            res.status(500).json({ message: 'Error fetching custom fields' });
        }
    },

    // Create service custom field
    createServiceCustomField: async (req, res) => {
        try {
            const { field_name, field_type = 'text' } = req.body;
            
            const [result] = await db.query(`
                INSERT INTO service_custom_fields (field_name, field_type)
                VALUES (?, ?)
            `, [field_name, field_type]);
            
            const [newField] = await db.query(`
                SELECT * FROM service_custom_fields WHERE id = ?
            `, [result.insertId]);
            
            res.status(201).json(newField[0]);
        } catch (error) {
            console.error('Error creating custom field:', error);
            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ message: 'Field name already exists' });
            }
            res.status(500).json({ message: 'Error creating custom field' });
        }
    },

    // Create or update custom field value for author_service
createOrUpdateValue: async (req, res) => {
    try {
        const { author_service_id, field_id, value } = req.body;
        
        // First, get the field type to know which column to update
        const [fieldInfo] = await db.query(`
            SELECT field_type FROM service_custom_fields WHERE id = ?
        `, [field_id]);
        
        if (fieldInfo.length === 0) {
            return res.status(404).json({ message: 'Custom field not found' });
        }
        
        const fieldType = fieldInfo[0].field_type;
        
        // Check if value already exists
        const [existing] = await db.query(`
            SELECT id FROM author_service_custom_values 
            WHERE author_service_id = ? AND field_id = ?
        `, [author_service_id, field_id]);
        
        // Prepare the value based on field type
        let valueColumn, valueData;
        switch (fieldType) {
            case 'number':
                valueColumn = 'value_number';
                valueData = value === '' || value === null ? null : parseFloat(value);
                break;
            case 'date':
                valueColumn = 'value_date';
                valueData = value || null;
                break;
            case 'boolean':
                valueColumn = 'value_boolean';
                valueData = value === 'true' || value === true || value === 1 || value === '1' ? 1 : 0;
                break;
            default:
                valueColumn = 'value_text';
                valueData = value;
        }
        
        if (existing.length > 0) {
            // UPDATE existing - use the correct value column
            await db.query(`
                UPDATE author_service_custom_values 
                SET ${valueColumn} = ?, value_text = ?, value_number = ?, value_date = ?, value_boolean = ?
                WHERE author_service_id = ? AND field_id = ?
            `, [
                valueData,
                fieldType === 'text' ? valueData : null,
                fieldType === 'number' ? valueData : null,
                fieldType === 'date' ? valueData : null,
                fieldType === 'boolean' ? valueData : null,
                author_service_id, 
                field_id
            ]);
            
            const [updated] = await db.query(`
                SELECT * FROM author_service_custom_values 
                WHERE author_service_id = ? AND field_id = ?
            `, [author_service_id, field_id]);
            
            res.json(updated[0]);
        } else {
            // INSERT new - set all value columns
            await db.query(`
                INSERT INTO author_service_custom_values 
                (author_service_id, field_id, value_text, value_number, value_date, value_boolean)
                VALUES (?, ?, ?, ?, ?, ?)
            `, [
                author_service_id, 
                field_id, 
                fieldType === 'text' ? valueData : null,
                fieldType === 'number' ? valueData : null,
                fieldType === 'date' ? valueData : null,
                fieldType === 'boolean' ? valueData : null
            ]);
            
            const [newValue] = await db.query(`
                SELECT * FROM author_service_custom_values 
                WHERE author_service_id = ? AND field_id = ?
            `, [author_service_id, field_id]);
            
            res.status(201).json(newValue[0]);
        }
    } catch (error) {
        console.error('Error saving custom field value:', error);
        
        // If it's still a duplicate error, try one more time with update
        if (error.code === 'ER_DUP_ENTRY') {
            try {
                const { author_service_id, field_id, value } = req.body;
                const [fieldInfo] = await db.query(`
                    SELECT field_type FROM service_custom_fields WHERE id = ?
                `, [field_id]);
                const fieldType = fieldInfo[0]?.field_type || 'text';
                
                let valueData = value;
                if (fieldType === 'number') valueData = parseFloat(value) || null;
                if (fieldType === 'boolean') valueData = value === 'true' || value === true ? 1 : 0;
                
                await db.query(`
                    UPDATE author_service_custom_values 
                    SET value_text = ?, value_number = ?, value_date = ?, value_boolean = ?
                    WHERE author_service_id = ? AND field_id = ?
                `, [
                    fieldType === 'text' ? valueData : null,
                    fieldType === 'number' ? valueData : null,
                    fieldType === 'date' ? valueData : null,
                    fieldType === 'boolean' ? valueData : null,
                    author_service_id, 
                    field_id
                ]);
                
                const [updated] = await db.query(`
                    SELECT * FROM author_service_custom_values 
                    WHERE author_service_id = ? AND field_id = ?
                `, [author_service_id, field_id]);
                
                return res.json(updated[0]);
            } catch (retryError) {
                console.error('Retry failed:', retryError);
                return res.status(500).json({ message: 'Error saving custom field value' });
            }
        }
        
        res.status(500).json({ message: 'Error saving custom field value' });
    }
},

    // Get all custom values for an author service
    getValuesByAuthorService: async (req, res) => {
        try {
            const { authorServiceId } = req.params;
            
            const [rows] = await db.query(`
                SELECT 
                    cv.*,
                    cf.field_name,
                    cf.field_type
                FROM author_service_custom_values cv
                JOIN service_custom_fields cf ON cv.field_id = cf.id
                WHERE cv.author_service_id = ?
            `, [authorServiceId]);
            
            res.json(rows);
        } catch (error) {
            console.error('Error fetching custom values:', error);
            res.status(500).json({ message: 'Error fetching custom values' });
        }
    },

    // Delete service custom field (soft delete)
// Hard delete - PERMANENTLY removes column and all values
deleteServiceCustomField: async (req, res) => {
    try {
        const { id } = req.params;
        
        // First delete all values (or let CASCADE handle it)
        await db.query(`
            DELETE FROM author_service_custom_values 
            WHERE field_id = ?
        `, [id]);
        
        // Then delete the field
        const [result] = await db.query(`
            DELETE FROM service_custom_fields 
            WHERE id = ?
        `, [id]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Custom field not found' });
        }
        
        res.json({ message: 'Custom field permanently deleted' });
    } catch (error) {
        console.error('Error deleting custom field:', error);
        res.status(500).json({ message: 'Error deleting custom field' });
    }
}
};

module.exports = customFieldController;