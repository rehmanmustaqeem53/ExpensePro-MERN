
import Notification from "../models/Notification.js";
import { getSocketIO } from "../config/socket.js";

// Emit notification refresh event to the specific user
const emitNotificationUpdate = (userId) => {
  const io = getSocketIO();

  if (io) {
    io.to(userId.toString()).emit("notifications:refresh");
  }
};

// Get all notifications
const getNotifications = async (req, res) => {
  const notifications = await Notification.find({
    user: req.user._id,
  }).sort({ createdAt: -1 });

  return res.status(200).json({
    success: true,
    count: notifications.length,
    notifications,
  });
};

// Get unread notification count
const getUnreadCount = async (req, res) => {
  const count = await Notification.countDocuments({
    user: req.user._id,
    isRead: false,
  });

  return res.status(200).json({
    success: true,
    unreadCount: count,
  });
};

// Mark one notification as read
const markNotificationAsRead = async (req, res) => {
  const notification = await Notification.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!notification) {
    return res.status(404).json({
      success: false,
      message: "Notification not found",
    });
  }

  if (!notification.isRead) {
    notification.isRead = true;
    notification.readAt = new Date();

    await notification.save();

    emitNotificationUpdate(req.user._id);
  }

  return res.status(200).json({
    success: true,
    message: "Notification marked as read",
    notification,
  });
};

// Mark all notifications as read
const markAllNotificationsAsRead = async (req, res) => {
  const result = await Notification.updateMany(
    {
      user: req.user._id,
      isRead: false,
    },
    {
      $set: {
        isRead: true,
        readAt: new Date(),
      },
    }
  );

  if (result.modifiedCount > 0) {
    emitNotificationUpdate(req.user._id);
  }

  return res.status(200).json({
    success: true,
    message: "All notifications marked as read",
  });
};

// Delete notification
const deleteNotification = async (req, res) => {
  const notification = await Notification.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!notification) {
    return res.status(404).json({
      success: false,
      message: "Notification not found",
    });
  }

  await notification.deleteOne();

  emitNotificationUpdate(req.user._id);

  return res.status(200).json({
    success: true,
    message: "Notification deleted successfully",
  });
};

// Delete all notifications
const deleteAllNotifications = async (req, res) => {
  await Notification.deleteMany({
    user: req.user._id,
  });

  emitNotificationUpdate(req.user._id);

  return res.status(200).json({
    success: true,
    message: "All notifications deleted successfully",
  });
};

export {
  getNotifications,
  getUnreadCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  deleteAllNotifications,
};
