import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/Navbar';
import { Lock, Mail, Sparkles, LogIn, AlertCircle, ShieldCheck, KeyRound, CheckCircle, RefreshCw } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState('USER');
  
  const [otp, setOtp] = useState('');
  const [showOtpScreen, setShowOtpScreen] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login, verifyLoginOtp, resendOtp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/dashboard';

  useEffect(() => {
    let timer;
    if (cooldown > 0) {
      timer = setInterval(() => {
        setCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');
    setLoading(true);

    try {
      const response = await login(email, password);
      if (response && response.otpRequired) {
        setShowOtpScreen(true);
        setInfoMessage(`Authentication code sent to ${email}. Please check your inbox.`);
        setCooldown(60);
      } else {
        setError('Unexpected login response. Please try again.');
      }
    } catch (err) {
      setError(err.message || 'Incorrect email or password. Try registering.');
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
      await verifyLoginOtp(email, otp, selectedRole);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Login verification failed. Please check your OTP code.');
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
      await resendOtp(email, 'LOGIN');
      setInfoMessage('A new login code has been sent to your email.');
      setCooldown(60);
    } catch (err) {
      setError(err.message || 'Failed to resend OTP.');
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
              {/* Title */}
              <div className="text-center space-y-2 mb-8">
                <h2 className="text-2xl font-bold tracking-tight text-gray-900">Welcome Back</h2>
                <p className="text-sm text-gray-500">Sign in to manage listings and access AI features</p>
              </div>

              {/* Error Alert */}
              {error && (
                <div className="mb-6 flex items-start space-x-2 rounded-xl bg-red-50 p-4 text-sm text-red-600 border border-red-200">
                  <AlertCircle className="h-5 w-5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleLoginSubmit} className="space-y-6">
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

                {/* Role override selector for demonstration purposes */}
                <div className="space-y-1.5 rounded-xl bg-primary-50/50 p-4 border border-primary-100">
                  <label className="flex items-center text-xs font-bold text-primary-700 tracking-wider uppercase mb-1">
                    <Sparkles className="mr-1 h-3.5 w-3.5 text-primary-500" />
                    Demo User Role override
                  </label>
                  <p className="text-[11px] text-primary-600 mb-2 leading-relaxed">
                    Select your role to easily test Admin, Registrar, and User flows.
                  </p>
                  <select
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value)}
                    className="w-full rounded-lg border border-primary-200 bg-white py-2 px-3 text-xs font-semibold text-gray-700 outline-none"
                  >
                    <option value="USER">Standard User (Owner/Seller)</option>
                    <option value="REGISTRAR">Registrar (Verification Officer)</option>
                    <option value="ADMIN">Administrator (Full Access)</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center rounded-xl bg-primary-600 py-3 font-semibold text-white shadow-md shadow-primary-200 hover:bg-primary-700 disabled:opacity-50 transition"
                >
                  {loading ? 'Validating Credentials...' : 'Sign In'}
                  <LogIn className="ml-2 h-4 w-4" />
                </button>
              </form>

              {/* Foot */}
              <div className="mt-8 text-center text-sm text-gray-500">
                Don't have an account?{' '}
                <Link to="/register" className="font-semibold text-primary-600 hover:underline">
                  Create an account
                </Link>
              </div>
            </>
          ) : (
            <>
              {/* OTP Screen Title */}
              <div className="text-center space-y-2 mb-6">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <h2 className="text-2xl font-bold tracking-tight text-gray-900">Sign In Verification</h2>
                <p className="text-xs text-gray-500">
                  Enter the 6-digit login verification code sent to <strong className="text-gray-700">{email}</strong>
                </p>
              </div>

              {/* Info Message */}
              {infoMessage && (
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
                  <label className="text-sm font-semibold text-gray-700">6-Digit OTP Code</label>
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
                  disabled={loading || otp.length !== 6}
                  className="flex w-full items-center justify-center rounded-xl bg-primary-600 py-3 font-semibold text-white shadow-md shadow-primary-200 hover:bg-primary-700 disabled:opacity-50 transition"
                >
                  {loading ? 'Verifying OTP & Signing in...' : 'Verify & Sign In'}
                  <CheckCircle className="ml-2 h-4 w-4" />
                </button>
              </form>

              {/* Resend Action */}
              <div className="mt-6 flex flex-col items-center space-y-2 border-t border-gray-100 pt-6">
                <p className="text-xs text-gray-500">Didn't receive the login code?</p>
                <button
                  type="button"
                  onClick={handleResendClick}
                  disabled={cooldown > 0 || loading}
                  className="flex items-center text-xs font-semibold text-primary-600 hover:underline disabled:text-gray-400 disabled:no-underline"
                >
                  <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                  {cooldown > 0 ? `Resend OTP in ${cooldown}s` : 'Resend Login OTP'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
