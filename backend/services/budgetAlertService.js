
import Budget from "../models/Budget.js";
import Transaction from "../models/Transaction.js";
import Notification from "../models/Notification.js";

import { getSocketIO } from "../config/socket.js";

// Notify the frontend when a user's notifications change
const emitNotificationUpdate = (userId) => {
  try {
    const io = getSocketIO();

    if (!io) {
      return;
    }

    // Send an update event only to this user's private room
    io.to(userId.toString()).emit("notifications:refresh");
  } catch (error) {
    // Socket errors should not interrupt budget calculations
    console.error(
      "Notification socket emission failed:",
      error.message
    );
  }
};

// Check budgets and generate notifications
const checkBudgetAlerts = async (userId) => {
  // Track whether notification records changed
  let notificationsChanged = false;

  // Find all budgets belonging to this user
  const budgets = await Budget.find({
    user: userId,
  });

  for (const budget of budgets) {
    // Inactive budgets should not have active alerts
    if (!budget.isActive) {
      const deleted = await Notification.deleteMany({
        user: userId,
        relatedBudget: budget._id,
        type: {
          $in: ["budget_warning", "budget_exceeded"],
        },
      });

      if (deleted.deletedCount > 0) {
        notificationsChanged = true;
      }

      continue;
    }

    // Build expense filter
    const transactionFilter = {
      user: userId,
      type: "expense",
      date: {
        $gte: budget.startDate,
        $lte: budget.endDate,
      },
    };

    // Filter by category when applicable
    if (budget.category) {
      transactionFilter.category = budget.category;
    }

    // Calculate total spending
    const result = await Transaction.aggregate([
      {
        $match: transactionFilter,
      },
      {
        $group: {
          _id: null,
          totalSpent: {
            $sum: "$amount",
          },
        },
      },
    ]);

    const totalSpent = result[0]?.totalSpent || 0;

    // Calculate spending percentage
    const percentage = (totalSpent / budget.amount) * 100;

    let notificationType = null;
    let notificationTitle = "";
    let notificationMessage = "";

    // Budget exceeded
    if (percentage >= 100) {
      notificationType = "budget_exceeded";
      notificationTitle = "Budget exceeded";

      notificationMessage =
        `You have spent ${totalSpent.toFixed(2)} ` +
        `out of your ${budget.amount.toFixed(2)} budget ` +
        `(${percentage.toFixed(1)}%).`;
    }

    // Budget warning
    else if (percentage >= budget.alertThreshold) {
      notificationType = "budget_warning";
      notificationTitle = "Budget warning";

      notificationMessage =
        `You have used ${percentage.toFixed(1)}% of your budget. ` +
        `Spent: ${totalSpent.toFixed(2)}. ` +
        `Budget: ${budget.amount.toFixed(2)}.`;
    }

    // Remove alerts if spending is below threshold
    if (!notificationType) {
      const deleted = await Notification.deleteMany({
        user: userId,
        relatedBudget: budget._id,
        type: {
          $in: ["budget_warning", "budget_exceeded"],
        },
      });

      if (deleted.deletedCount > 0) {
        notificationsChanged = true;
      }

      continue;
    }

    // Remove previous alert type if status changed
    const deleted = await Notification.deleteMany({
      user: userId,
      relatedBudget: budget._id,
      type: {
        $in: ["budget_warning", "budget_exceeded"],
        $ne: notificationType,
      },
    });

    if (deleted.deletedCount > 0) {
      notificationsChanged = true;
    }

    // Find existing notification
    const existingNotification = await Notification.findOne({
      user: userId,
      relatedBudget: budget._id,
      type: notificationType,
    });

    if (existingNotification) {
      // Update existing notification with latest spending information
      existingNotification.message = notificationMessage;
      existingNotification.title = notificationTitle;

      await existingNotification.save();

      notificationsChanged = true;
    } else {
      // Create notification
      await Notification.create({
        user: userId,
        title: notificationTitle,
        message: notificationMessage,
        type: notificationType,
        relatedBudget: budget._id,
      });

      notificationsChanged = true;
    }
  }

  // Notify the frontend once after all budget checks finish
  if (notificationsChanged) {
    emitNotificationUpdate(userId);
  }
};

export { checkBudgetAlerts };
