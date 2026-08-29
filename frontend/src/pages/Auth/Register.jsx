import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/Navbar';
import OtpInput from '../../components/OtpInput';
import { maskEmail, formatAuthErrorMessage } from '../../utils/authHelpers';
import {
  Lock,
  Mail,
  User,
  UserPlus,
  AlertCircle,
  CheckCircle,
  ShieldCheck,
  RefreshCw,
  Eye,
  EyeOff,
  ArrowLeft,
  Loader2
} from 'lucide-react';

const Register = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Step state: 'FORM' | 'OTP' | 'SUCCESS'
  const [step, setStep] = useState('FORM');
  const [otp, setOtp] = useState('');
  const [cooldown, setCooldown] = useState(0);

  // Status state
  const [loadingState, setLoadingState] = useState('idle'); // 'idle' | 'submitting' | 'verifying' | 'resending'
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  const { signup, verifyRegistrationOtp, resendOtp } = useAuth();
  const navigate = useNavigate();

  // 60-second countdown timer for Resend OTP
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
    setLoadingState('submitting');

    try {
      const res = await signup(username, email, password);
      if (res && res.otpRequired) {
        setStep('OTP');
        setInfoMessage('A 6-digit verification code has been sent to your email.');
        setCooldown(60);
      } else {
        setStep('SUCCESS');
        setTimeout(() => {
          navigate('/login');
        }, 1500);
      }
    } catch (err) {
      setError(formatAuthErrorMessage(err, 'Error creating account. Make sure username and email are unique.'));
    } finally {
      setLoadingState('idle');
    }
  };

  const handleVerifyOtpSubmit = async (e) => {
    if (e) e.preventDefault();
    if (otp.length !== 6 || loadingState !== 'idle') return;

    setError('');
    setInfoMessage('');
    setLoadingState('verifying');

    try {
      await verifyRegistrationOtp(email, otp);
      setStep('SUCCESS');
      setTimeout(() => {
        navigate('/login');
      }, 1500);
    } catch (err) {
      setError(formatAuthErrorMessage(err, 'Invalid or expired verification code. Please check the code and try again.'));
      setLoadingState('idle');
    }
  };

  const handleResendClick = async () => {
    if (cooldown > 0 || loadingState !== 'idle') return;
    setError('');
    setInfoMessage('');
    setLoadingState('resending');

    try {
      await resendOtp(email, 'REGISTRATION');
      setInfoMessage('New verification code sent to your email.');
      setCooldown(60);
      setOtp('');
    } catch (err) {
      setError(formatAuthErrorMessage(err, 'Failed to resend verification code. Please try again.'));
    } finally {
      setLoadingState('idle');
    }
  };

  const handleBackToRegistration = () => {
    setStep('FORM');
    setOtp('');
    setError('');
    setInfoMessage('');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      <Navbar />
      <div className="flex flex-col items-center justify-center px-4 py-12 sm:py-16 flex-1">
        <div className="w-full max-w-md rounded-3xl border border-gray-100 bg-white p-6 sm:p-8 shadow-xl transition-all duration-300">

          {/* STEP 1: REGISTRATION FORM */}
          {step === 'FORM' && (
            <div className="animate-fadeIn">
              <div className="text-center space-y-2 mb-8">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-50 text-primary-600 mb-3 shadow-inner">
                  <UserPlus className="h-6 w-6" />
                </div>
                <h2 className="text-2xl font-bold tracking-tight text-gray-900">Create Account</h2>
                <p className="text-xs sm:text-sm text-gray-500">
                  Sign up to access real estate listings and AI features
                </p>
              </div>

              {/* Error Alert */}
              {error && (
                <div className="mb-6 flex items-start space-x-2.5 rounded-2xl bg-red-50 p-4 text-xs sm:text-sm text-red-600 border border-red-200 animate-shake">
                  <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{error}</span>
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleRegisterSubmit} className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-xs sm:text-sm font-semibold text-gray-700">Username</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="johndoe"
                      autoComplete="username"
                      className="w-full rounded-xl border border-gray-250 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs sm:text-sm font-semibold text-gray-700">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      autoComplete="email"
                      className="w-full rounded-xl border border-gray-250 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs sm:text-sm font-semibold text-gray-700">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      autoComplete="new-password"
                      className="w-full rounded-xl border border-gray-250 py-3 pl-11 pr-11 text-sm outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none p-1"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loadingState !== 'idle'}
                  className="flex w-full items-center justify-center rounded-xl bg-primary-600 py-3.5 text-sm font-semibold text-white shadow-md shadow-primary-200 hover:bg-primary-700 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  {loadingState === 'submitting' ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Sending Verification Code...
                    </>
                  ) : (
                    <>
                      Register
                      <UserPlus className="ml-2 h-4 w-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Foot */}
              <div className="mt-8 text-center text-xs sm:text-sm text-gray-500">
                Already have an account?{' '}
                <Link to="/login" className="font-semibold text-primary-600 hover:underline">
                  Log in instead
                </Link>
              </div>
            </div>
          )}

          {/* STEP 2: OTP VERIFICATION */}
          {step === 'OTP' && (
            <div className="animate-fadeIn">
              {/* Header */}
              <div className="text-center space-y-2 mb-6">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-50 text-primary-600 mb-3 shadow-inner">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <h2 className="text-2xl font-bold tracking-tight text-gray-900">Verify your email</h2>
                <p className="text-xs sm:text-sm text-gray-500">
                  We've sent a 6-digit verification code to
                </p>
                <div className="inline-block rounded-full bg-slate-100 px-3.5 py-1 text-xs font-semibold text-slate-800 border border-slate-200">
                  {maskEmail(email)}
                </div>
              </div>

              {/* Info Message */}
              {infoMessage && !error && (
                <div className="mb-4 flex items-start space-x-2 rounded-2xl bg-sky-50 p-3.5 text-xs text-sky-700 border border-sky-200">
                  <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-sky-600" />
                  <span>{infoMessage}</span>
                </div>
              )}

              {/* Error Alert */}
              {error && (
                <div className="mb-4 flex items-start space-x-2 rounded-2xl bg-red-50 p-3.5 text-xs text-red-600 border border-red-200 animate-shake">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* OTP Form */}
              <form onSubmit={handleVerifyOtpSubmit} className="space-y-6">
                <OtpInput
                  value={otp}
                  onChange={(val) => {
                    setOtp(val);
                    if (error) setError('');
                  }}
                  disabled={loadingState !== 'idle'}
                  hasError={Boolean(error)}
                  onComplete={(completeOtp) => {
                    setOtp(completeOtp);
                  }}
                />

                <button
                  type="submit"
                  disabled={loadingState !== 'idle' || otp.length !== 6}
                  className="flex w-full items-center justify-center rounded-xl bg-primary-600 py-3.5 text-sm font-semibold text-white shadow-md shadow-primary-200 hover:bg-primary-700 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  {loadingState === 'verifying' ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Verifying Email...
                    </>
                  ) : (
                    <>
                      Verify Email
                      <CheckCircle className="ml-2 h-4 w-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Resend & Cooldown UX */}
              <div className="mt-6 flex flex-col items-center space-y-3 border-t border-gray-100 pt-6">
                {cooldown > 0 ? (
                  <p className="text-xs text-gray-500">
                    Didn't receive the code?{' '}
                    <span className="font-semibold text-gray-700">
                      Resend code in {cooldown}s
                    </span>
                  </p>
                ) : (
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-gray-500">Didn't receive the code?</span>
                    <button
                      type="button"
                      onClick={handleResendClick}
                      disabled={loadingState !== 'idle'}
                      className="inline-flex items-center text-xs font-semibold text-primary-600 hover:underline disabled:opacity-50"
                    >
                      {loadingState === 'resending' ? (
                        <>
                          <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <RefreshCw className="mr-1 h-3.5 w-3.5" />
                          Resend OTP
                        </>
                      )}
                    </button>
                  </div>
                )}

                {/* Back Option */}
                <button
                  type="button"
                  onClick={handleBackToRegistration}
                  disabled={loadingState !== 'idle'}
                  className="inline-flex items-center text-xs font-medium text-gray-500 hover:text-gray-800 transition pt-2"
                >
                  <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
                  Change email
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: SUCCESS EXPERIENCE */}
          {step === 'SUCCESS' && (
            <div className="py-8 text-center space-y-4 animate-fadeIn">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 animate-bounce">
                <CheckCircle className="h-10 w-10" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">✓ Email Verified Successfully</h3>
              <p className="text-xs sm:text-sm text-gray-500">
                Your account is ready. Redirecting to sign in...
              </p>
              <div className="pt-2 flex justify-center">
                <Loader2 className="h-6 w-6 text-primary-600 animate-spin" />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Register;
