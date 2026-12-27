
const mongoose = require("mongoose");
const Notification = require("../models/Notification");

// Get notifications for the logged-in user
const getNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({
            userId: req.user._id
        })
            .populate("relatedAppointment", "appointmentDate appointmentTime status")
            .sort({ createdAt: -1 })
            .limit(50);

        const unreadCount = await Notification.countDocuments({
            userId: req.user._id,
            isRead: false
        });

        res.status(200).json({
            success: true,
            unreadCount,
            notifications
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch notifications.",
            error: error.message
        });
    }
};

// Mark one notification as read
const markNotificationAsRead = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid notification ID."
            });
        }

        const notification = await Notification.findOneAndUpdate(
            {
                _id: id,
                userId: req.user._id
            },
            {
                isRead: true
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!notification) {
            return res.status(404).json({
                message: "Notification not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Notification marked as read.",
            notification
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to update notification.",
            error: error.message
        });
    }
};

// Mark all notifications as read
const markAllNotificationsAsRead = async (req, res) => {
    try {
        await Notification.updateMany(
            {
                userId: req.user._id,
                isRead: false
            },
            {
                isRead: true
            }
        );

        res.status(200).json({
            success: true,
            message: "All notifications marked as read."
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to update notifications.",
            error: error.message
        });
    }
};

// Delete one notification
const deleteNotification = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid notification ID."
            });
        }

        const notification = await Notification.findOneAndDelete({
            _id: id,
            userId: req.user._id
        });

        if (!notification) {
            return res.status(404).json({
                message: "Notification not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Notification deleted successfully."
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to delete notification.",
            error: error.message
        });
    }
};

module.exports = {
    getNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    deleteNotification
};
