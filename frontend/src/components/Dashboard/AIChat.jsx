import { useState, useRef } from 'react';
import { 
  getExplanation, 
  translateText, 
  generateAnswer, 
  askDoubt 
} from '../../services/aiService';
import AudioPlayer from './AudioPlayer';
import Advertisement from './Advertisement';
import { Send, Loader, Volume2 } from 'lucide-react';
import toast from 'react-hot-toast';

const AIChat = () => {
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [language, setLanguage] = useState('en');
  const [actionType, setActionType] = useState('explain');
  const [currentAd, setCurrentAd] = useState(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!inputText.trim()) {
      toast.error('Please enter some text');
      return;
    }

    const userMessage = {
      type: 'user',
      content: inputText,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setLoading(true);

    try {
      let response;

      switch (actionType) {
        case 'explain':
          response = await getExplanation(inputText, language);
          break;
        case 'translate':
          response = await translateText(inputText, language);
          break;
        case 'generate-answer':
          response = await generateAnswer(inputText, language);
          break;
        case 'doubt':
          response = await askDoubt(inputText, '', language);
          break;
        default:
          response = await getExplanation(inputText, language);
      }

      const aiMessage = {
        type: 'ai',
        content: response.data.explanation || response.data.translation || response.data.answer,
        timestamp: new Date(),
        language,
      };

      setMessages(prev => [...prev, aiMessage]);
      setInputText('');
      toast.success('Response generated successfully');
      
      // Show advertisement if available
      console.log('Response data:', response.data);
      console.log('Advertisement:', response.data.advertisement);
      
      if (response.data.advertisement) {
        console.log('Showing ad in 500ms...');
        setTimeout(() => {
          console.log('Setting ad:', response.data.advertisement);
          setCurrentAd(response.data.advertisement);
        }, 500); // Show ad 500ms after response
      } else {
        console.log('No advertisement in response');
      }
      
      setTimeout(scrollToBottom, 100);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to get AI response');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Main Chat Area */}
      <div className="lg:col-span-2">
        <div className="card h-[600px] flex flex-col">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 ? (
              <div className="flex items-center justify-center h-full text-gray-400">
                <div className="text-center">
                  <Volume2 size={48} className="mx-auto mb-4" />
                  <p className="text-lg">Start a conversation with AI</p>
                  <p className="text-sm">Ask questions, get explanations, or generate answers</p>
                </div>
              </div>
            ) : (
              <>
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-lg p-4 ${
                        message.type === 'user'
                          ? 'bg-primary-500 text-white'
                          : 'bg-gray-100 text-gray-900'
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{message.content}</p>
                      {message.type === 'ai' && (
                        <AudioPlayer text={message.content} language={message.language} />
                      )}
                      <p className="text-xs mt-2 opacity-70">
                        {message.timestamp.toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* Input Form */}
          <form onSubmit={handleSubmit} className="border-t p-4">
            <div className="flex space-x-2">
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Type your question or text here..."
                className="input-field flex-1 resize-none"
                rows="3"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading || !inputText.trim()}
                className="btn-primary h-fit self-end"
              >
                {loading ? (
                  <Loader className="animate-spin" size={20} />
                ) : (
                  <Send size={20} />
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Settings Panel */}
      <div className="space-y-6">
        {/* Action Type */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">Action Type</h3>
          <div className="space-y-2">
            {[
              { value: 'explain', label: 'Explain' },
              { value: 'translate', label: 'Translate' },
              { value: 'generate-answer', label: 'Generate Answer' },
              { value: 'doubt', label: 'Ask Doubt' },
            ].map((action) => (
              <label
                key={action.value}
                className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
              >
                <input
                  type="radio"
                  name="actionType"
                  value={action.value}
                  checked={actionType === action.value}
                  onChange={(e) => setActionType(e.target.value)}
                  className="w-4 h-4 text-primary-600"
                />
                <span className="text-gray-700">{action.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Language Selection */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">Language</h3>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="input-field"
          >
            <option value="en">English</option>
            <option value="hi">हिंदी (Hindi)</option>
            <option value="bn">বাংলা (Bengali)</option>
          </select>
        </div>

        {/* Tips */}
        <div className="card bg-blue-50">
          <h3 className="font-semibold text-blue-900 mb-3">💡 Tips</h3>
          <ul className="text-sm text-blue-800 space-y-2">
            <li>• Be specific with your questions</li>
            <li>• Use "Explain" for concepts</li>
            <li>• Use "Translate" for local language</li>
            <li>• Use "Generate Answer" for exams</li>
            <li>• Use "Ask Doubt" for quick questions</li>
          </ul>
        </div>
      </div>

      {/* Advertisement Modal */}
      {currentAd && (
        <Advertisement 
          ad={currentAd} 
          onClose={() => setCurrentAd(null)} 
        />
      )}
    </div>
  );
};

export default AIChat;
