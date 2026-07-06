const prisma = require('../prisma');

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = async (req, res) => {
    try {
        const user = await prisma.user.findUnique({ where: { id: req.user.id } });

        if (user) {
            const updatedUser = await prisma.user.update({
                where: { id: req.user.id },
                data: {
                    name: req.body.name || user.name,
                    phone: req.body.phone || user.phone,
                    address: req.body.address || user.address,
                    areaPincode: req.body.areaPincode || user.areaPincode,
                },
                select: { id: true, name: true, phone: true, role: true, address: true, areaPincode: true }
            });

            res.json(updatedUser);
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
const getUsers = async (req, res) => {
    try {
        const users = await prisma.user.findMany({
            select: { id: true, name: true, phone: true, role: true, createdAt: true }
        });
        res.json(users);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    updateUserProfile,
    getUsers
};
