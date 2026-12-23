
import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    // User who receives this notification
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Notification title
    title: {
      type: String,
      required: [true, "Notification title is required"],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    // Notification message
    message: {
      type: String,
      required: [true, "Notification message is required"],
      trim: true,
      maxlength: 500,
    },

    // Notification category
    type: {
      type: String,
      enum: [
        "transaction",
        "budget_warning",
        "budget_exceeded",
        "system",
      ],
      required: [true, "Notification type is required"],
    },

    // Whether notification has been read
    isRead: {
      type: Boolean,
      default: false,
    },

    // Date when notification was read
    readAt: {
      type: Date,
      default: null,
    },

    // Optional related transaction
    relatedTransaction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Transaction",
      default: null,
    },

    // Optional related budget
    relatedBudget: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Budget",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Improve notification retrieval by user and read status
notificationSchema.index({
  user: 1,
  isRead: 1,
  createdAt: -1,
});

// Improve notification retrieval by creation date
notificationSchema.index({
  user: 1,
  createdAt: -1,
});

const Notification = mongoose.model(
  "Notification",
  notificationSchema
);

export default Notification;
