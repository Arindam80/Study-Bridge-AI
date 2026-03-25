import { Link } from 'react-router-dom';
import { Brain, Globe, FileText, Volume2, MessageCircle, Clock, Shield, Zap } from 'lucide-react';

const Landing = () => {
  const features = [
    {
      icon: <Brain className="w-12 h-12 text-primary-500" />,
      title: 'AI-Powered Explanations',
      description: 'Get simplified explanations of complex topics with advanced AI',
    },
    {
      icon: <Globe className="w-12 h-12 text-primary-500" />,
      title: 'Multi-Language Support',
      description: 'Learn in Hindi, Bengali, or English - your choice',
    },
    {
      icon: <FileText className="w-12 h-12 text-primary-500" />,
      title: 'Document Processing',
      description: 'Upload images and PDFs for instant AI analysis',
    },
    {
      icon: <Volume2 className="w-12 h-12 text-primary-500" />,
      title: 'Audio Playback',
      description: 'Listen to explanations while studying or on the go',
    },
    {
      icon: <MessageCircle className="w-12 h-12 text-primary-500" />,
      title: 'Interactive Chat',
      description: 'Ask follow-up questions and clarify doubts instantly',
    },
    {
      icon: <Clock className="w-12 h-12 text-primary-500" />,
      title: 'Study History',
      description: 'Access all your previous conversations and notes',
    },
    {
      icon: <Shield className="w-12 h-12 text-primary-500" />,
      title: 'Secure & Private',
      description: 'Your data is encrypted and completely private',
    },
    {
      icon: <Zap className="w-12 h-12 text-primary-500" />,
      title: 'Instant Answers',
      description: 'Get exam-ready answers in seconds',
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="gradient-bg text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center fade-in">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              Your AI-Powered Study Companion
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-gray-100 max-w-3xl mx-auto">
              StudyBridge AI helps students learn faster with intelligent explanations,
              multi-language support, and personalized study assistance.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/signup"
                className="px-8 py-4 bg-white text-primary-600 font-bold rounded-lg text-lg hover:bg-gray-100 transform hover:scale-105 transition-all duration-200 shadow-lg"
              >
                Get Started Free
              </Link>
              <Link
                to="/login"
                className="px-8 py-4 bg-transparent border-2 border-white text-white font-bold rounded-lg text-lg hover:bg-white hover:text-primary-600 transition-all duration-200"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Powerful Features for Smart Learning
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Everything you need to ace your exams and master any subject
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="card text-center hover:scale-105 transform transition-all duration-200"
              >
                <div className="flex justify-center mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-600">
              Get started in just 3 simple steps
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 gradient-bg rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">
                1
              </div>
              <h3 className="text-2xl font-semibold mb-3">Sign Up</h3>
              <p className="text-gray-600">
                Create your free account with email verification
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 gradient-bg rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">
                2
              </div>
              <h3 className="text-2xl font-semibold mb-3">Upload or Type</h3>
              <p className="text-gray-600">
                Paste notes, upload images, or PDFs of your study material
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 gradient-bg rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">
                3
              </div>
              <h3 className="text-2xl font-semibold mb-3">Learn Smarter</h3>
              <p className="text-gray-600">
                Get AI explanations, translations, and exam answers instantly
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="gradient-bg text-white py-20">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-4xl font-bold mb-6">
            Ready to Transform Your Learning?
          </h2>
          <p className="text-xl mb-8">
            Join thousands of students who are learning smarter with StudyBridge AI
          </p>
          <Link
            to="/signup"
            className="px-10 py-4 bg-white text-primary-600 font-bold rounded-lg text-lg hover:bg-gray-100 transform hover:scale-105 transition-all duration-200 shadow-lg inline-block"
          >
            Start Learning Now
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p>&copy; {new Date().getFullYear()} StudyBridge AI. All rights reserved.</p>
          <p className="mt-2 text-sm">Empowering students with AI-driven education</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
