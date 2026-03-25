import { useState, useRef } from 'react';
import { Volume2, Square } from 'lucide-react';

const AudioPlayer = ({ text, language = 'en' }) => {
  const [playing, setPlaying] = useState(false);
  const speechSynthesis = window.speechSynthesis;
  const utteranceRef = useRef(null);

  const languageMap = {
    en: 'en-US',
    hi: 'hi-IN',
    bn: 'bn-IN',
  };

  const handlePlay = () => {
    if (!text) return;

    if (playing) {
      speechSynthesis.cancel();
      setPlaying(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = languageMap[language] || 'en-US';
    utterance.rate = 0.9;
    utterance.pitch = 1;

    utterance.onend = () => {
      setPlaying(false);
    };

    utterance.onerror = () => {
      setPlaying(false);
    };

    utteranceRef.current = utterance;
    speechSynthesis.speak(utterance);
    setPlaying(true);
  };

  return (
    <div className="mt-3">
      <button
        onClick={handlePlay}
        className="flex items-center space-x-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors text-sm"
      >
        {playing ? (
          <>
            <Square size={16} />
            <span>Stop Audio</span>
          </>
        ) : (
          <>
            <Volume2 size={16} />
            <span>Play Audio</span>
          </>
        )}
      </button>
    </div>
  );
};

export default AudioPlayer;
