const prisma = require('../prisma');

// @desc    Register a new tanker
// @route   POST /api/tankers
// @access  Private (Operators only)
const createTanker = async (req, res) => {
    try {
        const { vehicleNumber, capacityLiters, price, serviceArea } = req.body;

        if (!vehicleNumber || !capacityLiters || !price || !serviceArea) {
            return res.status(400).json({ message: 'Please provide all required fields' });
        }

        // Check if tanker exists
        const tankerExists = await prisma.tanker.findUnique({
            where: { vehicleNumber },
        });

        if (tankerExists) {
            return res.status(400).json({ message: 'Tanker with this vehicle number already exists' });
        }

        const tanker = await prisma.tanker.create({
            data: {
                operatorId: req.user.id,
                vehicleNumber,
                capacityLiters,
                price,
                serviceArea,
                isAvailable: true
            },
        });

        res.status(201).json(tanker);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get all tankers (with optional area filter)
// @route   GET /api/tankers
// @access  Public or Private (Residents)
const getTankers = async (req, res) => {
    try {
        const { area } = req.query;
        let query = { isAvailable: true };
        
        if (area) {
            // Basic matching for now, can be improved with PostGIS for real geography
            query.serviceArea = {
                contains: area,
                mode: 'insensitive', // PostgreSQL only
            };
        }

        const tankers = await prisma.tanker.findMany({
            where: query,
            include: {
                operator: {
                    select: { name: true, phone: true, id: true }
                }
            }
        });

        res.status(200).json(tankers);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get operator's tankers
// @route   GET /api/tankers/me
// @access  Private (Operators only)
const getMyTankers = async (req, res) => {
    try {
        const tankers = await prisma.tanker.findMany({
            where: { operatorId: req.user.id },
        });

        res.status(200).json(tankers);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Update a tanker (e.g., availability)
// @route   PUT /api/tankers/:id
// @access  Private (Operator who owns it)
const updateTanker = async (req, res) => {
    try {
        const { id } = req.params;
        const { capacityLiters, price, serviceArea, isAvailable } = req.body;

        const tanker = await prisma.tanker.findUnique({ where: { id } });

        if (!tanker) {
            return res.status(404).json({ message: 'Tanker not found' });
        }

        // Ensure user owns this tanker
        if (tanker.operatorId !== req.user.id && req.user.role !== 'ADMIN') {
            return res.status(403).json({ message: 'Not authorized to update this tanker' });
        }

        const updatedTanker = await prisma.tanker.update({
            where: { id },
            data: {
                capacityLiters,
                price,
                serviceArea,
                isAvailable,
            },
        });

        res.status(200).json(updatedTanker);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Delete a tanker
// @route   DELETE /api/tankers/:id
// @access  Private (Operator or Admin)
const deleteTanker = async (req, res) => {
    try {
        const { id } = req.params;

        const tanker = await prisma.tanker.findUnique({ where: { id } });

        if (!tanker) {
            return res.status(404).json({ message: 'Tanker not found' });
        }

        if (tanker.operatorId !== req.user.id && req.user.role !== 'ADMIN') {
            return res.status(403).json({ message: 'Not authorized to delete this tanker' });
        }

        await prisma.tanker.delete({ where: { id } });

        res.status(200).json({ message: 'Tanker deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    createTanker,
    getTankers,
    getMyTankers,
    updateTanker,
    deleteTanker
};
