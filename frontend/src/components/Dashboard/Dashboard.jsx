import { useState } from 'react';
import AIChat from './AIChat';
import FileUpload from './FileUpload';
import { Brain, Upload, BookOpen, MessageCircle } from 'lucide-react';

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('chat');

  const tabs = [
    { id: 'chat', label: 'AI Chat', icon: <MessageCircle size={20} /> },
    { id: 'upload', label: 'Upload Files', icon: <Upload size={20} /> },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 fade-in">
          <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center">
            <Brain className="mr-3 text-primary-500" size={40} />
            AI Study Assistant
          </h1>
          <p className="text-gray-600 text-lg">
            Get instant explanations, translations, and exam answers
          </p>
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors
                    ${
                      activeTab === tab.id
                        ? 'border-primary-500 text-primary-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }
                  `}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Content */}
        <div className="fade-in">
          {activeTab === 'chat' && <AIChat />}
          {activeTab === 'upload' && <FileUpload />}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
