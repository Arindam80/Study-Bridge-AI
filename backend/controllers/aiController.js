const axios = require('axios');
const Tesseract = require('tesseract.js');
const pdfParse = require('pdf-parse');
const fs = require('fs').promises;
const ChatHistory = require('../models/ChatHistory');

const DEFAULT_AI_TIMEOUT_MS = Number.parseInt(process.env.AI_TIMEOUT_MS || process.env.GEMINI_TIMEOUT_MS, 10) || 120000;
const DEFAULT_AI_MAX_OUTPUT_TOKENS = Number.parseInt(process.env.AI_MAX_OUTPUT_TOKENS, 10) || 4096;
const DEFAULT_AI_RETRY_COUNT = Number.parseInt(process.env.AI_RETRY_COUNT, 10) || 1;
const PDF_MAX_CHARS = Number.parseInt(process.env.AI_PDF_MAX_CHARS, 10) || 100000;
const PDF_CHUNK_THRESHOLD_CHARS = Number.parseInt(process.env.AI_PDF_CHUNK_THRESHOLD_CHARS, 10) || 15000;
const PDF_CHUNK_SIZE_CHARS = Number.parseInt(process.env.AI_PDF_CHUNK_SIZE_CHARS, 10) || 12000;

const AI_PROVIDER = (process.env.AI_PROVIDER || 'gemini').toLowerCase();
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_BASE_URL = process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1';

// AI API configuration - Using Google Gemini (FREE!)
const AI_CONFIG = {
  apiKey: process.env.GEMINI_API_KEY,
  model: process.env.AI_MODEL || 'gemini-2.5-flash',
  // Gemini API endpoint
  getApiUrl: function(modelOverride) {
    const model = modelOverride || this.model;
    return `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${this.apiKey}`;
  }
};

const AI_MODEL_FAST = process.env.AI_MODEL_FAST || AI_CONFIG.model;
const AI_MODEL_REASONING = process.env.AI_MODEL_REASONING || AI_CONFIG.model;

const OPENROUTER_CONFIG = {
  apiKey: OPENROUTER_API_KEY,
  baseUrl: OPENROUTER_BASE_URL,
  getApiUrl: function() {
    return `${this.baseUrl.replace(/\/$/, '')}/chat/completions`;
  }
};

// Random Advertisements
const ADVERTISEMENTS = [
  {
    id: 1,
    title: "🎓 Ace Your Exams with Premium Study Materials!",
    message: "Get access to 10,000+ practice questions, video lectures, and expert tips. Limited time offer: 50% off!",
    link: "https://example.com/premium",
    duration: 5000, // 5 seconds
  },
  {
    id: 2,
    title: "📚 Free E-Book: Top Study Techniques",
    message: "Download our comprehensive guide on effective study methods used by top scorers worldwide!",
    link: "https://example.com/ebook",
    duration: 5000,
  },
  {
    id: 3,
    title: "💡 Join Our AI Study Community",
    message: "Connect with 50,000+ students, share notes, and get instant doubt solving. Join FREE today!",
    link: "https://example.com/community",
    duration: 5000,
  },
  {
    id: 4,
    title: "🚀 Upgrade to StudyBridge Pro",
    message: "Unlimited AI questions, priority support, and advanced analytics. Try 7 days FREE!",
    link: "https://example.com/pro",
    duration: 5000,
  },
  {
    id: 5,
    title: "🏆 Scholarship Alert!",
    message: "Apply for our merit-based scholarship worth $5000. Applications close soon!",
    link: "https://example.com/scholarship",
    duration: 5000,
  },
  {
    id: 6,
    title: "📱 Download Our Mobile App",
    message: "Study on-the-go! Get instant AI help, offline notes, and daily practice. Available on iOS & Android.",
    link: "https://example.com/app",
    duration: 5000,
  },
  {
    id: 7,
    title: "🎯 Personalized Learning Paths",
    message: "AI-powered study plans tailored to your goals. Track progress and achieve 90%+ scores!",
    link: "https://example.com/learning-path",
    duration: 5000,
  },
  {
    id: 8,
    title: "👨‍🏫 Live Doubt Solving Sessions",
    message: "Join daily LIVE sessions with expert teachers. Clear your doubts in real-time. FREE for this week!",
    link: "https://example.com/live-sessions",
    duration: 5000,
  },
  {
    id: 9,
    title: "🎁 Refer & Earn Rewards!",
    message: "Invite friends and earn premium features FREE. Both get 1 month Pro membership!",
    link: "https://example.com/referral",
    duration: 5000,
  },
  {
    id: 10,
    title: "📊 Track Your Progress Dashboard",
    message: "Visualize your learning journey with detailed analytics, strength/weakness analysis, and smart recommendations.",
    link: "https://example.com/analytics",
    duration: 5000,
  },
];

// Get random advertisement
const getRandomAd = () => {
  const randomIndex = Math.floor(Math.random() * ADVERTISEMENTS.length);
  return ADVERTISEMENTS[randomIndex];
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const chunkText = (text, maxChunkChars) => {
  const normalized = String(text || '').replace(/\r\n/g, '\n');
  if (normalized.length <= maxChunkChars) return [normalized];

  const paragraphs = normalized.split(/\n{2,}/);
  const chunks = [];
  let current = '';

  const pushCurrent = () => {
    const trimmed = current.trim();
    if (trimmed) chunks.push(trimmed);
    current = '';
  };

  for (const paragraph of paragraphs) {
    const candidate = current ? `${current}\n\n${paragraph}` : paragraph;
    if (candidate.length <= maxChunkChars) {
      current = candidate;
      continue;
    }

    // If a single paragraph is too large, split it further.
    pushCurrent();
    if (paragraph.length <= maxChunkChars) {
      current = paragraph;
      continue;
    }

    for (let i = 0; i < paragraph.length; i += maxChunkChars) {
      chunks.push(paragraph.slice(i, i + maxChunkChars).trim());
    }
  }

  pushCurrent();
  return chunks.filter(Boolean);
};

const hasValidGeminiKey = () => !!(AI_CONFIG.apiKey && AI_CONFIG.apiKey !== 'your-gemini-api-key' && AI_CONFIG.apiKey.length >= 20);
const hasValidOpenRouterKey = () => !!(OPENROUTER_CONFIG.apiKey && OPENROUTER_CONFIG.apiKey.length >= 20);

const runGeminiText = async ({ prompt, systemMessage, timeoutMs, maxOutputTokens, temperature, model }) => {
  const fullPrompt = `${systemMessage}\n\nUser Query: ${prompt}`;
  const response = await axios.post(
    AI_CONFIG.getApiUrl(model),
    {
      contents: [{
        parts: [{
          text: fullPrompt,
        }],
      }],
      generationConfig: {
        temperature,
        maxOutputTokens,
      },
    },
    {
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: timeoutMs,
    }
  );

  if (!response.data?.candidates || response.data.candidates.length === 0) {
    throw new Error('No response from Gemini API');
  }

  const candidate = response.data.candidates[0];

  if (candidate.finishReason === 'SAFETY' || candidate.finishReason === 'RECITATION') {
    return `The AI response was blocked due to safety filters. Please try rephrasing your question or upload different content.`;
  }

  const parts = candidate.content?.parts;
  if (!Array.isArray(parts) || parts.length === 0) {
    throw new Error('Invalid response structure from Gemini API');
  }

  return parts.map((p) => p?.text).filter(Boolean).join('\n');
};

const runOpenRouterText = async ({ prompt, systemMessage, timeoutMs, maxOutputTokens, temperature, model }) => {
  const response = await axios.post(
    OPENROUTER_CONFIG.getApiUrl(),
    {
      model,
      messages: [
        { role: 'system', content: systemMessage },
        { role: 'user', content: prompt },
      ],
      temperature,
      max_tokens: maxOutputTokens,
    },
    {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${OPENROUTER_CONFIG.apiKey}`,
      },
      timeout: timeoutMs,
    }
  );

  const content = response.data?.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('No response from OpenRouter');
  }
  return content;
};

// Call AI API
const callAI = async (
  prompt,
  systemMessage = 'You are a helpful study assistant.',
  language = 'en',
  options = {}
) => {
  const requestedProvider = (options.provider || AI_PROVIDER || 'gemini').toLowerCase();
  const provider = requestedProvider === 'openrouter' ? (hasValidOpenRouterKey() ? 'openrouter' : (hasValidGeminiKey() ? 'gemini' : 'demo'))
    : (requestedProvider === 'gemini' ? (hasValidGeminiKey() ? 'gemini' : (hasValidOpenRouterKey() ? 'openrouter' : 'demo'))
      : (hasValidGeminiKey() ? 'gemini' : (hasValidOpenRouterKey() ? 'openrouter' : 'demo')));

  // DEMO MODE: If no valid API key, return mock responses
  if (provider === 'demo') {
    console.log('⚠️  DEMO MODE: Using mock AI responses (no Gemini API key configured)');
    
    // Language-specific demo responses
    const demoResponses = {
      en: `[DEMO MODE] This is a simulated AI response. 

The AI would normally analyze your content and provide:
- Simplified explanations
- Key concepts and summaries
- Step-by-step breakdowns
- Answers to your questions

To enable real AI features (100% FREE):
1. Get a FREE Gemini API key from https://makersuite.google.com/app/apikey
2. No credit card required!
3. Update GEMINI_API_KEY in backend/.env file

Your input: "${prompt.substring(0, 100)}..."`,
      
      hi: `[डेमो मोड] यह एक सिमुलेटेड AI प्रतिक्रिया है।

AI सामान्य रूप से आपकी सामग्री का विश्लेषण करेगा और प्रदान करेगा:
- सरल व्याख्याएं
- मुख्य अवधारणाएं और सारांश
- चरण-दर-चरण विवरण
- आपके प्रश्नों के उत्तर

वास्तविक AI सुविधाओं को सक्षम करने के लिए (100% मुफ़्त):
1. https://makersuite.google.com/app/apikey से मुफ़्त Gemini API key प्राप्त करें
2. क्रेडिट कार्ड की आवश्यकता नहीं!
3. backend/.env में GEMINI_API_KEY अपडेट करें

आपका इनपुट: "${prompt.substring(0, 100)}..."`,
      
      bn: `[ডেমো মোড] এটি একটি সিমুলেটেড AI প্রতিক্রিয়া।

AI সাধারণত আপনার কন্টেন্ট বিশ্লেষণ করবে এবং প্রদান করবে:
- সরলীকৃত ব্যাখ্যা
- মূল ধারণা এবং সারসংক্ষেপ
- ধাপে ধাপে বিবরণ
- আপনার প্রশ্নের উত্তর

প্রকৃত AI বৈশিষ্ট্য সক্ষম করতে (100% বিনামূল্যে):
1. https://makersuite.google.com/app/apikey থেকে বিনামূল্যে Gemini API key পান
2. ক্রেডিট কার্ডের প্রয়োজন নেই!
3. backend/.env তে GEMINI_API_KEY আপডেট করুন

আপনার ইনপুট: "${prompt.substring(0, 100)}..."`
    };
    
    return demoResponses[language] || demoResponses['en'];
  }

  const timeoutMs = Number.isFinite(options.timeoutMs) ? options.timeoutMs : DEFAULT_AI_TIMEOUT_MS;
  const maxOutputTokens = Number.isFinite(options.maxOutputTokens) ? options.maxOutputTokens : DEFAULT_AI_MAX_OUTPUT_TOKENS;
  const temperature = Number.isFinite(options.temperature) ? options.temperature : 0.7;
  const retryCount = Number.isFinite(options.retryCount) ? options.retryCount : DEFAULT_AI_RETRY_COUNT;
  const model = options.model || AI_MODEL_REASONING;

  for (let attempt = 0; attempt <= retryCount; attempt++) {
    try {
      if (provider === 'openrouter') {
        return await runOpenRouterText({ prompt, systemMessage, timeoutMs, maxOutputTokens, temperature, model });
      }

      return await runGeminiText({ prompt, systemMessage, timeoutMs, maxOutputTokens, temperature, model });
    } catch (error) {
      const status = error.response?.status;
      const data = error.response?.data;
      const isTimeout = error.code === 'ECONNABORTED' || String(error.message || '').toLowerCase().includes('timeout');
      const isRetryable = isTimeout || (status >= 500 && status <= 599);

      console.error('AI API error:', {
        message: error.message,
        code: error.code,
        status,
        response: data,
        attempt: attempt + 1,
        retries: retryCount + 1,
        timeoutMs,
      });

      // If quota exceeded (Gemini), provide helpful demo response in appropriate language
      if (provider === 'gemini' && (data?.error?.code === 'insufficient_quota' || status === 429)) {
        console.log('⚠️  Gemini API quota exceeded. Switching to DEMO MODE');

        const quotaResponses = {
          en: `[DEMO MODE - API Rate Limit] 

Your Gemini API quota has been exceeded for now. It will reset soon (FREE tier: 60 requests/minute).

Your content: "${prompt.substring(0, 150)}..."

Please wait a moment and try again. The API is 100% FREE - no payment needed!`,

          hi: `[डेमो मोड - API दर सीमा] 

आपका Gemini API कोटा अभी के लिए समाप्त हो गया है। यह जल्द ही रीसेट हो जाएगा (मुफ़्त टियर: 60 अनुरोध/मिनट)।

आपकी सामग्री: "${prompt.substring(0, 150)}..."

कृपया थोड़ी देर प्रतीक्षा करें और पुनः प्रयास करें। API 100% मुफ़्त है - भुगतान की आवश्यकता नहीं!`,

          bn: `[ডেমো মোড - API রেট লিমিট] 

আপনার Gemini API কোটা এখনকার জন্য শেষ হয়ে গেছে। এটি শীঘ্রই রিসেট হবে (ফ্রি টিয়ার: প্রতি মিনিটে 60টি অনুরোধ)।

আপনার কন্টেন্ট: "${prompt.substring(0, 150)}..."

অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করুন এবং আবার চেষ্টা করুন। API 100% বিনামূল্যে - কোনো পেমেন্ট লাগবে না!`,
        };

        return quotaResponses[language] || quotaResponses['en'];
      }

      if (attempt < retryCount && isRetryable) {
        const backoffMs = 500 * Math.pow(2, attempt);
        console.log(`⏳ Retrying AI request in ${backoffMs}ms...`);
        await sleep(backoffMs);
        continue;
      }

      // Return detailed error for debugging
      const errorMsg = data?.error?.message || error.message;
      console.error('Throwing error:', errorMsg);
      throw new Error(`AI service error: ${errorMsg}`);
    }
  }
};

// Save chat history
const saveChatHistory = async (userId, inputText, inputType, aiResponse, language, actionType, metadata = {}) => {
  try {
    const safeInputText = typeof inputText === 'string'
      ? inputText.slice(0, 5000)
      : String(inputText || '').slice(0, 5000);

    await ChatHistory.create({
      userId,
      inputText: safeInputText,
      inputType,
      aiResponse,
      language,
      actionType,
      metadata,
    });
  } catch (error) {
    console.error('Save chat history error:', error);
  }
};

// @desc    Get AI explanation
// @route   POST /api/ai/explain
// @access  Private
exports.explain = async (req, res) => {
  const startTime = Date.now();
  
  try {
    const { text, language = 'en' } = req.body;

    if (!text || text.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Text is required',
      });
    }

    const languageMap = {
      en: 'English',
      hi: 'Hindi',
      bn: 'Bengali',
    };

    const systemMessage = `You are an expert educational assistant. Explain concepts in simple, clear ${languageMap[language]} that students can easily understand.`;
    const prompt = `Explain the following topic in simple terms:\n\n${text}`;

    const aiResponse = await callAI(prompt, systemMessage, language, { model: AI_MODEL_REASONING });

    // Save to history
    await saveChatHistory(
      req.user._id,
      text,
      'text',
      aiResponse,
      language,
      'explain',
      { processingTime: Date.now() - startTime, model: AI_MODEL_REASONING }
    );

    res.status(200).json({
      success: true,
      data: {
        explanation: aiResponse,
        language,
        advertisement: getRandomAd(), // Include random ad
      },
    });
  } catch (error) {
    console.error('Explain error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to generate explanation',
    });
  }
};

// @desc    Translate to local language
// @route   POST /api/ai/translate
// @access  Private
exports.translate = async (req, res) => {
  const startTime = Date.now();
  
  try {
    const { text, targetLanguage = 'hi' } = req.body;

    if (!text || text.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Text is required',
      });
    }

    const languageMap = {
      hi: 'Hindi',
      bn: 'Bengali',
      en: 'English',
    };

    const prompt = `Translate and explain the following educational content in ${languageMap[targetLanguage]}, maintaining academic context:\n\n${text}`;

    const aiResponse = await callAI(prompt, 'You are a helpful study assistant.', targetLanguage, { model: AI_MODEL_REASONING });

    // Save to history
    await saveChatHistory(
      req.user._id,
      text,
      'text',
      aiResponse,
      targetLanguage,
      'translate',
      { processingTime: Date.now() - startTime, model: AI_MODEL_REASONING }
    );

    res.status(200).json({
      success: true,
      data: {
        translation: aiResponse,
        targetLanguage,
        advertisement: getRandomAd(), // Include random ad
      },
    });
  } catch (error) {
    console.error('Translate error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Translation failed',
    });
  }
};

// @desc    Generate exam answer
// @route   POST /api/ai/generate-answer
// @access  Private
exports.generateAnswer = async (req, res) => {
  const startTime = Date.now();
  
  try {
    const { question, language = 'en', wordCount = 200 } = req.body;

    if (!question || question.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Question is required',
      });
    }

    const languageMap = {
      en: 'English',
      hi: 'Hindi',
      bn: 'Bengali',
    };

    const systemMessage = `You are an expert academic writer. Generate well-structured, formal exam answers.`;
    const prompt = `Generate a comprehensive exam answer (approximately ${wordCount} words) in ${languageMap[language]} for the following question:\n\n${question}\n\nProvide a well-structured answer with introduction, main points, and conclusion.`;

    const aiResponse = await callAI(prompt, systemMessage, language, { model: AI_MODEL_REASONING });

    // Save to history
    await saveChatHistory(
      req.user._id,
      question,
      'text',
      aiResponse,
      language,
      'generate-answer',
      { processingTime: Date.now() - startTime, wordCount, model: AI_MODEL_REASONING }
    );

    res.status(200).json({
      success: true,
      data: {
        answer: aiResponse,
        language,
        advertisement: getRandomAd(), // Include random ad
      },
    });
  } catch (error) {
    console.error('Generate answer error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to generate answer',
    });
  }
};

// @desc    Ask follow-up doubt
// @route   POST /api/ai/ask-doubt
// @access  Private
exports.askDoubt = async (req, res) => {
  const startTime = Date.now();
  
  try {
    const { doubt, context = '', language = 'en' } = req.body;

    if (!doubt || doubt.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Doubt/question is required',
      });
    }

    const languageMap = {
      en: 'English',
      hi: 'Hindi',
      bn: 'Bengali',
    };

    const systemMessage = `You are a patient tutor helping students clarify their doubts. Provide clear, concise answers in ${languageMap[language]}.`;
    const prompt = context 
      ? `Context: ${context}\n\nStudent's doubt: ${doubt}\n\nProvide a clear answer.`
      : `Student's doubt: ${doubt}\n\nProvide a clear answer.`;

    const aiResponse = await callAI(prompt, systemMessage, language, { model: AI_MODEL_REASONING });

    // Save to history
    await saveChatHistory(
      req.user._id,
      doubt,
      'text',
      aiResponse,
      language,
      'doubt',
      { processingTime: Date.now() - startTime, hasContext: !!context, model: AI_MODEL_REASONING }
    );

    res.status(200).json({
      success: true,
      data: {
        answer: aiResponse,
        language,
        advertisement: getRandomAd(), // Include random ad
      },
    });
  } catch (error) {
    console.error('Ask doubt error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to answer doubt',
    });
  }
};

// @desc    Process image with OCR + AI
// @route   POST /api/ai/process-image
// @access  Private
exports.processImage = async (req, res) => {
  const startTime = Date.now();
  
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Image file is required',
      });
    }

    const { language = 'en', action = 'explain' } = req.body;

    // Perform OCR
    const { data: { text } } = await Tesseract.recognize(req.file.path, 'eng');

    if (!text || text.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No text found in image',
      });
    }

    const languageMap = {
      en: 'English',
      hi: 'Hindi',
      bn: 'Bengali',
    };

    const prompt = `Extracted text from image:\n\n${text}\n\nProvide a clear explanation in ${languageMap[language]}.`;
    const aiResponse = await callAI(prompt, 'You are a helpful study assistant.', language, { model: AI_MODEL_REASONING });

    // Clean up uploaded file
    await fs.unlink(req.file.path);

    // Save to history
    await saveChatHistory(
      req.user._id,
      text,
      'image',
      aiResponse,
      language,
      action,
      { 
        fileName: req.file.originalname,
        fileSize: req.file.size,
        processingTime: Date.now() - startTime,
        model: AI_MODEL_REASONING 
      }
    );

    res.status(200).json({
      success: true,
      data: {
        extractedText: text,
        explanation: aiResponse,
        language,
        advertisement: getRandomAd(), // Include random ad
      },
    });
  } catch (error) {
    console.error('Process image error:', error);
    
    // Clean up file on error
    if (req.file) {
      await fs.unlink(req.file.path).catch(console.error);
    }

    res.status(500).json({
      success: false,
      message: error.message || 'Image processing failed',
    });
  }
};

// @desc    Process PDF
// @route   POST /api/ai/process-pdf
// @access  Private
exports.processPDF = async (req, res) => {
  const startTime = Date.now();
  
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'PDF file is required',
      });
    }

    const { language = 'en', action = 'explain' } = req.body;

    // Read and parse PDF
    const dataBuffer = await fs.readFile(req.file.path);
    const pdfData = await pdfParse(dataBuffer);

    if (!pdfData.text || pdfData.text.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No text found in PDF',
      });
    }

    // Extract full text from PDF
    const text = pdfData.text;
    
    console.log(`📄 PDF Info: ${pdfData.numpages} pages, ${text.length} characters extracted`);
    
    // For very large PDFs, cap total characters to keep API calls sane
    const extractedText = text.length > PDF_MAX_CHARS
      ? text.substring(0, PDF_MAX_CHARS) + `\n\n[Document truncated - showing first ${PDF_MAX_CHARS.toLocaleString()} characters]`
      : text;

    console.log(`📝 Sending ${extractedText.length} characters to AI...`);

    const languageMap = {
      en: 'English',
      hi: 'Hindi',
      bn: 'Bengali',
    };

    const systemMessage = 'You are a helpful study assistant that provides detailed, comprehensive explanations of educational content.';

    let aiResponse;
    if (extractedText.length > PDF_CHUNK_THRESHOLD_CHARS) {
      console.log(`📚 Large PDF detected. Chunking input (~${PDF_CHUNK_SIZE_CHARS} chars/chunk)...`);
      const chunks = chunkText(extractedText, PDF_CHUNK_SIZE_CHARS);
      console.log(`🧩 Created ${chunks.length} chunks`);

      const chunkSummaries = [];
      for (let i = 0; i < chunks.length; i++) {
        console.log(`🧠 Summarizing chunk ${i + 1}/${chunks.length} (${chunks[i].length} chars)...`);
        const chunkPrompt = `You will receive chunk ${i + 1} of ${chunks.length} from a PDF.\n\n` +
          `Task: write clean study notes in ${languageMap[language]} for ONLY this chunk.\n` +
          `Requirements: headings, key definitions, key points, formulas (if any), examples (if present). Keep it concise but complete.\n\n` +
          `Chunk text:\n${chunks[i]}`;

        const chunkResponse = await callAI(chunkPrompt, systemMessage, language, {
          temperature: 0.3,
          maxOutputTokens: 2048,
          timeoutMs: DEFAULT_AI_TIMEOUT_MS,
          model: AI_MODEL_FAST,
        });

        chunkSummaries.push(`### Chunk ${i + 1}/${chunks.length} Notes\n${chunkResponse}`);
      }

      const finalPrompt = `You are given study notes from ${chunks.length} chunks of a PDF.\n\n` +
        `Combine them into ONE coherent, comprehensive study guide in ${languageMap[language]}.\n` +
        `- Remove duplicates\n- Keep important details\n- Use clear section headings\n- End with: (1) Key takeaways, (2) Common exam questions.\n\n` +
        `Chunk notes:\n\n${chunkSummaries.join('\n\n')}`;

      console.log(`🤖 Calling AI to combine ${chunks.length} chunk summaries...`);
      aiResponse = await callAI(finalPrompt, systemMessage, language, {
        temperature: 0.3,
        maxOutputTokens: Math.max(DEFAULT_AI_MAX_OUTPUT_TOKENS, 4096),
        timeoutMs: DEFAULT_AI_TIMEOUT_MS,
        model: AI_MODEL_REASONING,
      });
    } else {
      const prompt = `Extracted text from PDF (${pdfData.numpages} pages):\n\n${extractedText}\n\n` +
        `Provide a comprehensive summary and explanation in ${languageMap[language]}. ` +
        `Cover all major topics, concepts, and important details.`;

      console.log(`🤖 Calling AI with ${languageMap[language]} language...`);
      aiResponse = await callAI(prompt, systemMessage, language, {
        temperature: 0.3,
        maxOutputTokens: Math.max(DEFAULT_AI_MAX_OUTPUT_TOKENS, 4096),
        timeoutMs: DEFAULT_AI_TIMEOUT_MS,
        model: AI_MODEL_REASONING,
      });
    }

    console.log(`✅ AI response received: ${aiResponse.length} characters`);

    // Clean up uploaded file
    await fs.unlink(req.file.path);

    // Save to history
    await saveChatHistory(
      req.user._id,
      extractedText,
      'pdf',
      aiResponse,
      language,
      action,
      { 
        fileName: req.file.originalname,
        fileSize: req.file.size,
        pages: pdfData.numpages,
        processingTime: Date.now() - startTime,
        model: AI_MODEL_REASONING 
      }
    );

    res.status(200).json({
      success: true,
      data: {
        extractedText: extractedText,
        explanation: aiResponse,
        pages: pdfData.numpages,
        language,
        advertisement: getRandomAd(), // Include random ad
      },
    });
  } catch (error) {
    console.error('Process PDF error:', error);
    
    // Clean up file on error
    if (req.file) {
      await fs.unlink(req.file.path).catch(console.error);
    }

    res.status(500).json({
      success: false,
      message: error.message || 'PDF processing failed',
    });
  }
};

module.exports = exports;
