const prisma = require('../prisma');

// @desc    Create new booking
// @route   POST /api/bookings
// @access  Private (Residents only)
const createBooking = async (req, res) => {
    try {
        const { tankerId, scheduledTime, amount } = req.body;

        if (!tankerId || !amount) {
            return res.status(400).json({ message: 'Tanker ID and amount are required' });
        }

        // Verify tanker exists and is available
        const tanker = await prisma.tanker.findUnique({ where: { id: tankerId } });

        if (!tanker) {
            return res.status(404).json({ message: 'Tanker not found' });
        }
        if (!tanker.isAvailable) {
            return res.status(400).json({ message: 'Tanker is currently not available' });
        }

        const booking = await prisma.booking.create({
            data: {
                residentId: req.user.id,
                tankerId,
                scheduledTime: scheduledTime ? new Date(scheduledTime) : null,
                amount,
                status: 'PENDING',
                paymentStatus: 'PENDING'
            }
        });

        res.status(201).json(booking);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get user's bookings (Resident or Operator)
// @route   GET /api/bookings
// @access  Private
const getBookings = async (req, res) => {
    try {
        let bookings;

        if (req.user.role === 'RESIDENT') {
            bookings = await prisma.booking.findMany({
                where: { residentId: req.user.id },
                include: {
                    tanker: {
                        include: { operator: { select: { name: true, phone: true } } }
                    }
                },
                orderBy: { createdAt: 'desc' }
            });
        } else if (req.user.role === 'OPERATOR') {
            bookings = await prisma.booking.findMany({
                where: {
                    tanker: { operatorId: req.user.id }
                },
                include: {
                    resident: { select: { name: true, phone: true, address: true, areaPincode: true } },
                    tanker: true
                },
                orderBy: { createdAt: 'desc' }
            });
        } else if (req.user.role === 'ADMIN') {
            bookings = await prisma.booking.findMany({
                include: {
                    resident: { select: { name: true } },
                    tanker: { include: { operator: { select: { name: true } } } }
                },
                orderBy: { createdAt: 'desc' }
            });
        }

        res.status(200).json(bookings);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Update booking status
// @route   PUT /api/bookings/:id/status
// @access  Private
const updateBookingStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body; // 'ACCEPTED', 'ENROUTE', 'DELIVERED', 'CANCELLED'

        const booking = await prisma.booking.findUnique({
            where: { id },
            include: { tanker: true }
        });

        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        // Authorization checks
        if (req.user.role === 'RESIDENT' && status !== 'CANCELLED') {
            return res.status(403).json({ message: 'Residents can only cancel bookings' });
        }

        if (req.user.role === 'OPERATOR' && booking.tanker.operatorId !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized to update this booking' });
        }

        const updatedData = { status };
        
        if (status === 'DELIVERED') {
            updatedData.deliveredTime = new Date();
        }

        const updatedBooking = await prisma.booking.update({
            where: { id },
            data: updatedData
        });

        res.status(200).json(updatedBooking);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    createBooking,
    getBookings,
    updateBookingStatus
};
