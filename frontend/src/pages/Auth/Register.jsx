import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/Navbar';
import { Lock, Mail, User, UserPlus, AlertCircle, CheckCircle, KeyRound, RefreshCw, ShieldCheck } from 'lucide-react';

const Register = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const [otp, setOtp] = useState('');
  const [showOtpScreen, setShowOtpScreen] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const { signup, verifyRegistrationOtp, resendOtp } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let timer;
    if (cooldown > 0) {
      timer = setInterval(() => {
        setCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');
    setLoading(true);

    try {
      const res = await signup(username, email, password);
      if (res && res.otpRequired) {
        setShowOtpScreen(true);
        setInfoMessage(`Verification code sent to ${email}. Please check your inbox.`);
        setCooldown(60);
      } else {
        setSuccess(true);
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      }
    } catch (err) {
      setError(err.message || 'Error creating account. Make sure username/email are unique.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtpSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');
    setLoading(true);

    try {
      await verifyRegistrationOtp(email, otp);
      setSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err) {
      setError(err.message || 'Verification failed. Please check the code and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendClick = async () => {
    if (cooldown > 0) return;
    setError('');
    setInfoMessage('');
    setLoading(true);

    try {
      await resendOtp(email, 'REGISTRATION');
      setInfoMessage('A new verification code has been sent to your email.');
      setCooldown(60);
    } catch (err) {
      setError(err.message || 'Failed to resend code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="flex flex-col items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-3xl border border-gray-100 bg-white p-8 shadow-xl">
          {!showOtpScreen ? (
            <>
              {/* Register Title */}
              <div className="text-center space-y-2 mb-8">
                <h2 className="text-2xl font-bold tracking-tight text-gray-900">Create Account</h2>
                <p className="text-sm text-gray-500">Sign up to get access to real estate listings and AI features</p>
              </div>

              {/* Success Banner */}
              {success && (
                <div className="mb-6 flex items-start space-x-2 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700 border border-emerald-200 animate-pulse">
                  <CheckCircle className="h-5 w-5 shrink-0" />
                  <span>Registration successful! Redirecting you to login...</span>
                </div>
              )}

              {/* Error Alert */}
              {error && (
                <div className="mb-6 flex items-start space-x-2 rounded-xl bg-red-50 p-4 text-sm text-red-600 border border-red-200">
                  <AlertCircle className="h-5 w-5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleRegisterSubmit} className="space-y-6">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-gray-700">Username</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="johndoe"
                      className="w-full rounded-xl border border-gray-250 py-3 pl-11 pr-4 text-sm outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-gray-700">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full rounded-xl border border-gray-250 py-3 pl-11 pr-4 text-sm outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-gray-700">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-xl border border-gray-250 py-3 pl-11 pr-4 text-sm outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || success}
                  className="flex w-full items-center justify-center rounded-xl bg-primary-600 py-3 font-semibold text-white shadow-md shadow-primary-200 hover:bg-primary-700 disabled:opacity-50 transition"
                >
                  {loading ? 'Sending Verification Code...' : 'Register'}
                  <UserPlus className="ml-2 h-4 w-4" />
                </button>
              </form>

              {/* Foot */}
              <div className="mt-8 text-center text-sm text-gray-500">
                Already have an account?{' '}
                <Link to="/login" className="font-semibold text-primary-600 hover:underline">
                  Log in instead
                </Link>
              </div>
            </>
          ) : (
            <>
              {/* OTP Verification Title */}
              <div className="text-center space-y-2 mb-6">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <h2 className="text-2xl font-bold tracking-tight text-gray-900">Verify Email Address</h2>
                <p className="text-xs text-gray-500">
                  Enter the 6-digit verification code sent to <strong className="text-gray-700">{email}</strong>
                </p>
              </div>

              {/* Success Banner */}
              {success && (
                <div className="mb-6 flex items-start space-x-2 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700 border border-emerald-200">
                  <CheckCircle className="h-5 w-5 shrink-0" />
                  <span>Email verified successfully! Redirecting to login...</span>
                </div>
              )}

              {/* Info Message */}
              {infoMessage && !success && (
                <div className="mb-6 flex items-start space-x-2 rounded-xl bg-blue-50 p-4 text-xs text-blue-700 border border-blue-200">
                  <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{infoMessage}</span>
                </div>
              )}

              {/* Error Alert */}
              {error && (
                <div className="mb-6 flex items-start space-x-2 rounded-xl bg-red-50 p-4 text-sm text-red-600 border border-red-200">
                  <AlertCircle className="h-5 w-5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* OTP Form */}
              <form onSubmit={handleVerifyOtpSubmit} className="space-y-6">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-gray-700">6-Digit Verification Code</label>
                  <div className="relative">
                    <KeyRound className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.trim())}
                      placeholder="123456"
                      className="w-full tracking-widest text-center text-lg font-bold rounded-xl border border-gray-250 py-3 pl-11 pr-4 outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || success || otp.length !== 6}
                  className="flex w-full items-center justify-center rounded-xl bg-primary-600 py-3 font-semibold text-white shadow-md shadow-primary-200 hover:bg-primary-700 disabled:opacity-50 transition"
                >
                  {loading ? 'Verifying Code...' : 'Verify OTP'}
                  <CheckCircle className="ml-2 h-4 w-4" />
                </button>
              </form>

              {/* Resend Action */}
              <div className="mt-6 flex flex-col items-center space-y-2 border-t border-gray-100 pt-6">
                <p className="text-xs text-gray-500">Didn't receive the email?</p>
                <button
                  type="button"
                  onClick={handleResendClick}
                  disabled={cooldown > 0 || loading}
                  className="flex items-center text-xs font-semibold text-primary-600 hover:underline disabled:text-gray-400 disabled:no-underline"
                >
                  <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                  {cooldown > 0 ? `Resend OTP in ${cooldown}s` : 'Resend OTP Code'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Register;
