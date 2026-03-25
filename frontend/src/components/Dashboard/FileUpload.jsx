import { useState } from 'react';
import { processImage, processPDF } from '../../services/aiService';
import { validateFile } from '../../utils/validation';
import AudioPlayer from './AudioPlayer';
import { Upload, FileText, Image, Loader, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const FileUpload = () => {
  const [file, setFile] = useState(null);
  const [language, setLanguage] = useState('en');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [preview, setPreview] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    
    if (!selectedFile) return;

    const validation = validateFile(selectedFile);
    
    if (!validation.isValid) {
      toast.error(validation.error);
      return;
    }

    setFile(selectedFile);
    setResult(null);

    // Create preview for images
    if (selectedFile.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(selectedFile);
    } else {
      setPreview(null);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error('Please select a file');
      return;
    }

    setLoading(true);

    try {
      let response;

      if (file.type.startsWith('image/')) {
        response = await processImage(file, language);
      } else if (file.type === 'application/pdf') {
        response = await processPDF(file, language);
      }

      setResult(response.data);
      toast.success('File processed successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to process file');
    } finally {
      setLoading(false);
    }
  };

  const resetUpload = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Upload Section */}
      <div className="card">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Upload Document</h2>

        {/* Language Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Output Language
          </label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="input-field"
            disabled={loading}
          >
            <option value="en">English</option>
            <option value="hi">हिंदी (Hindi)</option>
            <option value="bn">বাংলা (Bengali)</option>
          </select>
        </div>

        {/* File Input */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Choose File (Image or PDF)
          </label>
          <div className="relative">
            <input
              type="file"
              accept="image/jpeg,image/png,image/jpg,application/pdf"
              onChange={handleFileChange}
              className="hidden"
              id="file-upload"
              disabled={loading}
            />
            <label
              htmlFor="file-upload"
              className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-primary-500 transition-colors"
            >
              {preview ? (
                <img src={preview} alt="Preview" className="max-h-full object-contain" />
              ) : (
                <>
                  <Upload className="w-12 h-12 text-gray-400 mb-3" />
                  <p className="text-gray-600 text-center">
                    Click to upload or drag and drop
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    JPEG, PNG, or PDF (max 10MB)
                  </p>
                </>
              )}
            </label>
          </div>

          {file && (
            <div className="mt-3 flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div className="flex items-center space-x-2">
                {file.type.startsWith('image/') ? (
                  <Image className="text-green-600" size={20} />
                ) : (
                  <FileText className="text-green-600" size={20} />
                )}
                <span className="text-sm text-green-800 font-medium">
                  {file.name}
                </span>
              </div>
              <CheckCircle className="text-green-600" size={20} />
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex space-x-3">
          <button
            onClick={handleUpload}
            disabled={!file || loading}
            className="btn-primary flex-1"
          >
            {loading ? (
              <>
                <Loader className="animate-spin mr-2" size={20} />
                Processing...
              </>
            ) : (
              'Process File'
            )}
          </button>

          {file && (
            <button
              onClick={resetUpload}
              disabled={loading}
              className="btn-secondary"
            >
              Reset
            </button>
          )}
        </div>

        {/* Info */}
        <div className="mt-6 bg-blue-50 border-l-4 border-blue-500 p-4">
          <h4 className="font-semibold text-blue-900 mb-2">How it works:</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>1. Upload an image or PDF of your notes</li>
            <li>2. AI extracts text using OCR</li>
            <li>3. Get AI-powered explanation</li>
            <li>4. Listen to audio in your language</li>
          </ul>
        </div>
      </div>

      {/* Results Section */}
      <div className="card">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">AI Response</h2>

        {!result ? (
          <div className="flex items-center justify-center h-64 text-gray-400">
            <div className="text-center">
              <FileText size={48} className="mx-auto mb-4" />
              <p>Upload a file to see AI-generated explanation</p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Extracted Text */}
            {result.extractedText && (
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Extracted Text:</h3>
                <div className="bg-gray-50 p-4 rounded-lg max-h-32 overflow-y-auto">
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">
                    {result.extractedText.substring(0, 500)}
                    {result.extractedText.length > 500 && '...'}
                  </p>
                </div>
              </div>
            )}

            {/* AI Explanation */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">AI Explanation:</h3>
              <div className="bg-gradient-to-br from-primary-50 to-secondary-50 p-4 rounded-lg">
                <p className="text-gray-800 whitespace-pre-wrap">
                  {result.explanation}
                </p>
                <AudioPlayer text={result.explanation} language={language} />
              </div>
            </div>

            {/* Metadata */}
            {result.pages && (
              <div className="text-sm text-gray-600">
                <p>📄 Pages: {result.pages}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default FileUpload;
