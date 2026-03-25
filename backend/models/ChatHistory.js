const mongoose = require('mongoose');

const chatHistorySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  inputText: {
    type: String,
    required: true,
    maxlength: [5000, 'Input text cannot exceed 5000 characters'],
  },
  inputType: {
    type: String,
    enum: ['text', 'image', 'pdf'],
    default: 'text',
  },
  aiResponse: {
    type: String,
    required: true,
  },
  language: {
    type: String,
    enum: ['en', 'hi', 'bn'],
    default: 'en',
  },
  actionType: {
    type: String,
    enum: ['explain', 'translate', 'generate-answer', 'doubt'],
    required: true,
  },
  metadata: {
    fileName: String,
    fileSize: Number,
    processingTime: Number,
    model: String,
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true,
  },
}, {
  timestamps: true,
});

// Compound index for user queries
chatHistorySchema.index({ userId: 1, timestamp: -1 });

// Index for efficient deletion
chatHistorySchema.index({ userId: 1, _id: 1 });

// Static method to get user history
chatHistorySchema.statics.getUserHistory = async function(userId, limit = 50, skip = 0) {
  return await this.find({ userId })
    .sort({ timestamp: -1 })
    .limit(limit)
    .skip(skip)
    .select('-__v');
};

// Static method to get specific chat
chatHistorySchema.statics.getChatById = async function(chatId, userId) {
  const chat = await this.findOne({ _id: chatId, userId });
  
  if (!chat) {
    throw new Error('Chat not found or unauthorized');
  }
  
  return chat;
};

// Static method to delete user's chat
chatHistorySchema.statics.deleteUserChat = async function(chatId, userId) {
  const result = await this.deleteOne({ _id: chatId, userId });
  
  if (result.deletedCount === 0) {
    throw new Error('Chat not found or unauthorized');
  }
  
  return result;
};

// Static method to clear all user history
chatHistorySchema.statics.clearUserHistory = async function(userId) {
  return await this.deleteMany({ userId });
};

// Static method to get chat statistics
chatHistorySchema.statics.getUserStats = async function(userId) {
  const stats = await this.aggregate([
    { $match: { userId: mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: '$actionType',
        count: { $sum: 1 },
      },
    },
  ]);

  const totalChats = await this.countDocuments({ userId });
  
  return {
    totalChats,
    byActionType: stats,
  };
};

module.exports = mongoose.model('ChatHistory', chatHistorySchema);
