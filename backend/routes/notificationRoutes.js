
import express from "express";

import {
  getNotifications,
  getUnreadCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  deleteAllNotifications,
} from "../controllers/notificationController.js";

import { protect } from "../middleware/authMiddleware.js";

import { validateRequest } from "../validators/authValidator.js";

import validateMongoId from "../validators/commonValidator.js";

const router = express.Router();

// All notification routes require authentication
router.use(protect);

// Get all notifications
router.get("/", getNotifications);

// Get unread notification count
router.get("/unread-count", getUnreadCount);

// Mark all notifications as read
router.patch("/read-all", markAllNotificationsAsRead);

// Delete all notifications
router.delete("/delete-all", deleteAllNotifications);

// Mark one notification as read
router.patch(
  "/:id/read",
  validateMongoId,
  validateRequest,
  markNotificationAsRead
);

// Delete one notification
router.delete(
  "/:id",
  validateMongoId,
  validateRequest,
  deleteNotification
);

export default router;
