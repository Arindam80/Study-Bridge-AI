import { useState, useEffect } from 'react';
import { X, ExternalLink } from 'lucide-react';

const Advertisement = ({ ad, onClose }) => {
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    if (!ad) return;

    // Auto-close after duration
    const duration = ad.duration || 5000;
    const interval = 50; // Update every 50ms
    const steps = duration / interval;
    let currentStep = 0;

    const timer = setInterval(() => {
      currentStep++;
      setProgress(100 - (currentStep / steps) * 100);

      if (currentStep >= steps) {
        clearInterval(timer);
        handleClose();
      }
    }, interval);

    return () => clearInterval(timer);
  }, [ad]);

  const handleClose = () => {
    setVisible(false);
    setTimeout(() => {
      onClose?.();
    }, 300);
  };

  if (!ad || !visible) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white rounded-lg shadow-2xl max-w-md w-full overflow-hidden transform transition-all animate-scale-in">
        {/* Progress Bar */}
        <div className="h-1 bg-gray-200">
          <div
            className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-50"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Ad Content */}
        <div className="p-6">
          {/* Close Button */}
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={24} />
          </button>

          {/* Ad Title */}
          <div className="mb-4">
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              {ad.title}
            </h3>
          </div>

          {/* Ad Message */}
          <p className="text-gray-700 mb-6 leading-relaxed">
            {ad.message}
          </p>

          {/* CTA Button */}
          {ad.link && (
            <a
              href={ad.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-lg hover:shadow-lg transform hover:scale-105 transition-all duration-200"
            >
              Learn More
              <ExternalLink size={18} />
            </a>
          )}

          {/* Skip Button */}
          <button
            onClick={handleClose}
            className="ml-4 text-gray-500 hover:text-gray-700 font-medium"
          >
            Skip ({Math.ceil(progress / 20)}s)
          </button>
        </div>

        {/* Sponsor Tag */}
        <div className="px-6 py-2 bg-gray-50 border-t border-gray-200">
          <p className="text-xs text-gray-500 text-center">
            📢 Sponsored Advertisement
          </p>
        </div>
      </div>
    </div>
  );
};

export default Advertisement;
