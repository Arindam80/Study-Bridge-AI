const ChatHistory = require('../models/ChatHistory');

// @desc    Get user's chat history
// @route   GET /api/history
// @access  Private
exports.getHistory = async (req, res) => {
  try {
    const { limit = 50, skip = 0, actionType, language } = req.query;

    const filter = { userId: req.user._id };
    
    if (actionType) {
      filter.actionType = actionType;
    }
    
    if (language) {
      filter.language = language;
    }

    const history = await ChatHistory.getUserHistory(
      req.user._id,
      parseInt(limit),
      parseInt(skip)
    );

    const total = await ChatHistory.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: {
        history,
        pagination: {
          total,
          limit: parseInt(limit),
          skip: parseInt(skip),
          hasMore: total > parseInt(skip) + parseInt(limit),
        },
      },
    });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch chat history',
    });
  }
};

// @desc    Get specific chat by ID
// @route   GET /api/history/:chatId
// @access  Private
exports.getChatById = async (req, res) => {
  try {
    const { chatId } = req.params;

    const chat = await ChatHistory.getChatById(chatId, req.user._id);

    res.status(200).json({
      success: true,
      data: chat,
    });
  } catch (error) {
    console.error('Get chat error:', error);
    res.status(404).json({
      success: false,
      message: error.message || 'Chat not found',
    });
  }
};

// @desc    Delete specific chat
// @route   DELETE /api/history/:chatId
// @access  Private
exports.deleteChat = async (req, res) => {
  try {
    const { chatId } = req.params;

    await ChatHistory.deleteUserChat(chatId, req.user._id);

    res.status(200).json({
      success: true,
      message: 'Chat deleted successfully',
    });
  } catch (error) {
    console.error('Delete chat error:', error);
    res.status(404).json({
      success: false,
      message: error.message || 'Failed to delete chat',
    });
  }
};

// @desc    Clear all chat history
// @route   DELETE /api/history
// @access  Private
exports.clearHistory = async (req, res) => {
  try {
    const result = await ChatHistory.clearUserHistory(req.user._id);

    res.status(200).json({
      success: true,
      message: 'Chat history cleared successfully',
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    console.error('Clear history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to clear chat history',
    });
  }
};

// @desc    Get user statistics
// @route   GET /api/history/stats
// @access  Private
exports.getStats = async (req, res) => {
  try {
    const stats = await ChatHistory.getUserStats(req.user._id);

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch statistics',
    });
  }
};

module.exports = exports;
