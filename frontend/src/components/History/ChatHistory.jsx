import { useState, useEffect } from 'react';
import { getChatHistory, deleteChat, clearHistory } from '../../services/aiService';
import { Clock, Trash2, Eye, Languages, FileText, Loader } from 'lucide-react';
import toast from 'react-hot-toast';

const ChatHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedChat, setSelectedChat] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await getChatHistory(50, 0);
      setHistory(response.data.history);
    } catch (error) {
      toast.error('Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (chatId) => {
    if (!window.confirm('Are you sure you want to delete this chat?')) return;

    try {
      await deleteChat(chatId);
      setHistory(prev => prev.filter(chat => chat._id !== chatId));
      if (selectedChat?._id === chatId) {
        setSelectedChat(null);
      }
      toast.success('Chat deleted successfully');
    } catch (error) {
      toast.error('Failed to delete chat');
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm('Are you sure you want to clear all history? This cannot be undone!')) return;

    try {
      await clearHistory();
      setHistory([]);
      setSelectedChat(null);
      toast.success('All history cleared');
    } catch (error) {
      toast.error('Failed to clear history');
    }
  };

  const filteredHistory = filter === 'all' 
    ? history 
    : history.filter(chat => chat.actionType === filter);

  const actionTypeLabels = {
    explain: 'Explanation',
    translate: 'Translation',
    'generate-answer': 'Exam Answer',
    doubt: 'Doubt',
  };

  const languageLabels = {
    en: 'English',
    hi: 'Hindi',
    bn: 'Bengali',
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Chat History</h1>
            <p className="text-gray-600">View and manage your previous conversations</p>
          </div>

          {history.length > 0 && (
            <button
              onClick={handleClearAll}
              className="px-6 py-3 bg-red-500 text-white font-semibold rounded-lg hover:bg-red-600 transition-colors flex items-center space-x-2"
            >
              <Trash2 size={20} />
              <span>Clear All</span>
            </button>
          )}
        </div>

        {/* Filter */}
        {history.length > 0 && (
          <div className="mb-6 card">
            <div className="flex space-x-2 overflow-x-auto">
              <button
                onClick={() => setFilter('all')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
                  filter === 'all'
                    ? 'bg-primary-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                All ({history.length})
              </button>
              {Object.entries(actionTypeLabels).map(([key, label]) => {
                const count = history.filter(chat => chat.actionType === key).length;
                return count > 0 ? (
                  <button
                    key={key}
                    onClick={() => setFilter(key)}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
                      filter === key
                        ? 'bg-primary-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {label} ({count})
                  </button>
                ) : null;
              })}
            </div>
          </div>
        )}

        {filteredHistory.length === 0 ? (
          <div className="card text-center py-12">
            <Clock size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No History Found</h3>
            <p className="text-gray-600">Start using AI features to build your history</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* History List */}
            <div className="space-y-4 max-h-[700px] overflow-y-auto">
              {filteredHistory.map((chat) => (
                <div
                  key={chat._id}
                  className="card hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => setSelectedChat(chat)}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center space-x-2">
                      <span className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-xs font-semibold">
                        {actionTypeLabels[chat.actionType]}
                      </span>
                      <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold flex items-center">
                        <Languages size={12} className="mr-1" />
                        {languageLabels[chat.language]}
                      </span>
                      {chat.inputType !== 'text' && (
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold flex items-center">
                          <FileText size={12} className="mr-1" />
                          {chat.inputType.toUpperCase()}
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-gray-800 font-medium mb-2 line-clamp-2">
                    {chat.inputText}
                  </p>
                  
                  <p className="text-gray-600 text-sm line-clamp-3 mb-3">
                    {chat.aiResponse}
                  </p>

                  <div className="flex justify-between items-center text-xs text-gray-500">
                    <span className="flex items-center">
                      <Clock size={12} className="mr-1" />
                      {new Date(chat.timestamp).toLocaleString()}
                    </span>
                    <div className="flex space-x-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedChat(chat);
                        }}
                        className="text-primary-600 hover:text-primary-700 flex items-center"
                      >
                        <Eye size={14} className="mr-1" />
                        View
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(chat._id);
                        }}
                        className="text-red-600 hover:text-red-700 flex items-center"
                      >
                        <Trash2 size={14} className="mr-1" />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Detail View */}
            <div className="lg:sticky lg:top-24 h-fit">
              {selectedChat ? (
                <div className="card">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-xl font-bold text-gray-900">Chat Details</h3>
                    <button
                      onClick={() => handleDelete(selectedChat._id)}
                      className="text-red-600 hover:text-red-700 flex items-center"
                    >
                      <Trash2 size={16} className="mr-1" />
                      Delete
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-500 mb-1">Action Type</p>
                      <span className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm font-semibold">
                        {actionTypeLabels[selectedChat.actionType]}
                      </span>
                    </div>

                    <div>
                      <p className="text-sm text-gray-500 mb-1">Language</p>
                      <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-semibold">
                        {languageLabels[selectedChat.language]}
                      </span>
                    </div>

                    <div>
                      <p className="text-sm text-gray-500 mb-2">Your Input</p>
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="text-gray-800 whitespace-pre-wrap">{selectedChat.inputText}</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm text-gray-500 mb-2">AI Response</p>
                      <div className="bg-gradient-to-br from-primary-50 to-secondary-50 p-4 rounded-lg">
                        <p className="text-gray-800 whitespace-pre-wrap">{selectedChat.aiResponse}</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm text-gray-500">Timestamp</p>
                      <p className="text-gray-700">{new Date(selectedChat.timestamp).toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="card text-center py-12">
                  <Eye size={48} className="mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600">Select a chat to view details</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatHistory;
