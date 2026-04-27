const authController = {
    verifyPasscode: async (req, res) => {
        try {
            const { passcode } = req.body;
            
            if (!passcode) {
                return res.status(400).json({ message: 'Passcode is required' });
            }
            
            if (passcode === process.env.PASSCODE) {
                // Generate a simple token (timestamp + passcode hash)
                const token = Buffer.from(`${Date.now()}:${passcode}`).toString('base64');
                res.json({ 
                    success: true, 
                    token,
                    message: 'Access granted'
                });
            } else {
                res.status(401).json({ 
                    success: false, 
                    message: 'Invalid passcode' 
                });
            }
        } catch (error) {
            console.error('Error verifying passcode:', error);
            res.status(500).json({ message: 'Error verifying passcode' });
        }
    }
};

module.exports = authController;