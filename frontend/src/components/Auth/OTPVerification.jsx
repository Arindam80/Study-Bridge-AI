import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { verifyOTP, resendOTP } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import { validateOTP } from '../../utils/validation';
import { Mail, ArrowRight, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

const OTPVerification = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const email = location.state?.email || '';
  const name = location.state?.name || '';

  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');

  if (!email) {
    navigate('/signup');
    return null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateOTP(otp)) {
      setError('OTP must be 6 digits');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await verifyOTP(email, otp);
      toast.success(response.message);
      login(response.user);
      navigate('/dashboard');
    } catch (error) {
      setError(error.response?.data?.message || 'Invalid OTP');
      toast.error(error.response?.data?.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    setError('');

    try {
      const response = await resendOTP(email);
      toast.success(response.message);
      setOtp('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to resend OTP');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 fade-in">
        <div className="text-center">
          <div className="w-16 h-16 gradient-bg rounded-full flex items-center justify-center mx-auto mb-4">
            <Mail className="text-white" size={32} />
          </div>
          <h2 className="text-3xl font-bold text-gray-900">Verify Your Email</h2>
          <p className="mt-2 text-gray-600">
            We've sent a 6-digit code to
          </p>
          <p className="font-semibold text-gray-900">{email}</p>
        </div>

        <form className="mt-8 space-y-6 card" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="otp" className="block text-sm font-medium text-gray-700 mb-2">
              Enter OTP
            </label>
            <input
              id="otp"
              name="otp"
              type="text"
              required
              maxLength={6}
              value={otp}
              onChange={(e) => {
                setOtp(e.target.value.replace(/\D/g, ''));
                setError('');
              }}
              className={`input-field text-center text-2xl tracking-widest font-bold ${
                error ? 'border-red-500' : ''
              }`}
              placeholder="000000"
            />
            {error && <p className="mt-2 text-sm text-red-600 text-center">{error}</p>}
          </div>

          <div className="bg-blue-50 border-l-4 border-blue-500 p-4">
            <p className="text-sm text-blue-700">
              <strong>Note:</strong> The OTP is valid for 10 minutes only
            </p>
          </div>

          <button
            type="submit"
            disabled={loading || otp.length !== 6}
            className="w-full btn-primary flex items-center justify-center"
          >
            {loading ? (
              <div className="loading-spinner w-6 h-6 border-2"></div>
            ) : (
              <>
                <span>Verify Email</span>
                <ArrowRight className="ml-2 h-5 w-5" />
              </>
            )}
          </button>

          <div className="text-center">
            <p className="text-sm text-gray-600 mb-2">Didn't receive the code?</p>
            <button
              type="button"
              onClick={handleResend}
              disabled={resending}
              className="text-primary-600 hover:text-primary-700 font-semibold text-sm flex items-center justify-center mx-auto"
            >
              {resending ? (
                <>
                  <RefreshCw className="animate-spin mr-2 h-4 w-4" />
                  Resending...
                </>
              ) : (
                <>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Resend OTP
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OTPVerification;
