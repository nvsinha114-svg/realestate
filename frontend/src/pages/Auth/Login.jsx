import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/Navbar';
import OtpInput from '../../components/OtpInput';
import PageBackground from '../../components/ui/PageBackground';
import { maskEmail, formatAuthErrorMessage } from '../../utils/authHelpers';
import {
  Lock,
  Mail,
  Sparkles,
  LogIn,
  AlertCircle,
  ShieldCheck,
  CheckCircle,
  RefreshCw,
  Eye,
  EyeOff,
  ArrowLeft,
  Loader2,
  Building,
  TrendingUp,
  Award,
  Check
} from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState('USER');

  // Step state: 'FORM' | 'OTP' | 'SUCCESS'
  const [step, setStep] = useState('FORM');
  const [otp, setOtp] = useState('');
  const [cooldown, setCooldown] = useState(0);

  // Status state
  const [loadingState, setLoadingState] = useState('idle'); // 'idle' | 'submitting' | 'verifying' | 'resending'
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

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
    setLoadingState('submitting');

    try {
      const response = await login(email, password);
      if (response && response.otpRequired) {
        setStep('OTP');
        setInfoMessage(`A 6-digit verification code has been sent to your email.`);
        setCooldown(60);
      } else {
        setError('Unexpected authentication response. Please try again.');
      }
    } catch (err) {
      setError(formatAuthErrorMessage(err, 'Incorrect email or password. Please try again.'));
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
      await verifyLoginOtp(email, otp, selectedRole);
      setStep('SUCCESS');
      setTimeout(() => {
        navigate(from, { replace: true });
      }, 1200);
    } catch (err) {
      setError(formatAuthErrorMessage(err, 'Invalid or expired verification code. Please try again.'));
      setLoadingState('idle');
    }
  };

  const handleResendClick = async () => {
    if (cooldown > 0 || loadingState !== 'idle') return;
    setError('');
    setInfoMessage('');
    setLoadingState('resending');

    try {
      await resendOtp(email, 'LOGIN');
      setInfoMessage('New verification code sent to your email.');
      setCooldown(60);
      setOtp('');
    } catch (err) {
      setError(formatAuthErrorMessage(err, 'Failed to resend verification code. Please try again.'));
    } finally {
      setLoadingState('idle');
    }
  };

  const handleBackToCredentials = () => {
    setStep('FORM');
    setOtp('');
    setError('');
    setInfoMessage('');
  };

  return (
    <PageBackground variant="auth">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-4xl rounded-3xl glass-card shadow-soft-lg grid grid-cols-1 lg:grid-cols-12 overflow-hidden border border-white/70">
          
          {/* Left Column: Form & OTP Controls */}
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between space-y-6">
            
            {/* Step Progress Bar */}
            <div className="flex items-center justify-between border-b border-slate-200/60 pb-4">
              <div className="flex items-center space-x-2">
                <div className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                  step === 'FORM' ? 'bg-primary-600 text-white' : 'bg-emerald-500 text-white'
                }`}>
                  {step !== 'FORM' ? <Check className="h-3.5 w-3.5" /> : '1'}
                </div>
                <span className={`text-xs font-bold ${step === 'FORM' ? 'text-slate-900' : 'text-slate-500'}`}>
                  Credentials
                </span>
              </div>

              <span className="text-slate-300 text-xs">→</span>

              <div className="flex items-center space-x-2">
                <div className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                  step === 'OTP' ? 'bg-primary-600 text-white' : step === 'SUCCESS' ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-500'
                }`}>
                  {step === 'SUCCESS' ? <Check className="h-3.5 w-3.5" /> : '2'}
                </div>
                <span className={`text-xs font-bold ${step === 'OTP' ? 'text-slate-900' : 'text-slate-500'}`}>
                  Verify OTP
                </span>
              </div>

              <span className="text-slate-300 text-xs">→</span>

              <div className="flex items-center space-x-2">
                <div className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                  step === 'SUCCESS' ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-500'
                }`}>
                  3
                </div>
                <span className={`text-xs font-bold ${step === 'SUCCESS' ? 'text-slate-900' : 'text-slate-500'}`}>
                  Complete
                </span>
              </div>
            </div>

            {/* STEP 1: CREDENTIALS FORM */}
            {step === 'FORM' && (
              <div className="animate-fadeIn space-y-5">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Welcome Back</h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">
                    Sign in to access your portfolio, listings, and AI tools.
                  </p>
                </div>

                {error && (
                  <div className="flex items-start space-x-2.5 rounded-2xl bg-rose-50/90 p-4 text-xs sm:text-sm text-rose-600 border border-rose-200 animate-shake">
                    <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@example.com"
                        className="w-full rounded-xl border border-slate-250/80 bg-white/90 py-3 pl-10 pr-4 text-xs sm:text-sm outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full rounded-xl border border-slate-250/80 bg-white/90 py-3 pl-10 pr-10 text-xs sm:text-sm outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Demo Role Selector */}
                  <div className="rounded-2xl bg-primary-50/50 p-3 border border-primary-100 space-y-1">
                    <label className="flex items-center text-[10px] font-bold text-primary-700 tracking-wider uppercase">
                      <Sparkles className="mr-1.5 h-3.5 w-3.5 text-primary-500" />
                      Demo Role Override
                    </label>
                    <select
                      value={selectedRole}
                      onChange={(e) => setSelectedRole(e.target.value)}
                      className="w-full rounded-xl border border-primary-200 bg-white/90 py-1.5 px-3 text-xs font-semibold text-slate-700 outline-none"
                    >
                      <option value="USER">Standard User (Owner/Seller)</option>
                      <option value="REGISTRAR">Registrar (Verification Officer)</option>
                      <option value="ADMIN">Administrator (Full Access)</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={loadingState !== 'idle'}
                    className="btn-primary w-full py-3.5 text-xs sm:text-sm font-bold shadow-md shadow-primary-200"
                  >
                    {loadingState === 'submitting' ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Validating Credentials...
                      </>
                    ) : (
                      <>
                        Sign In
                        <LogIn className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </button>
                </form>

                <p className="text-center text-xs text-slate-500 pt-1">
                  Don't have an account?{' '}
                  <Link to="/register" className="font-bold text-primary-600 hover:underline">
                    Create an account
                  </Link>
                </p>
              </div>
            )}

            {/* STEP 2: OTP VERIFICATION */}
            {step === 'OTP' && (
              <div className="animate-fadeIn space-y-5">
                <div className="text-center space-y-2">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-50 text-primary-600 mb-1">
                    <ShieldCheck className="h-6 w-6" />
                  </div>
                  <h2 className="text-2xl font-extrabold text-slate-900">Verify your email</h2>
                  <p className="text-xs text-slate-500">We've sent a 6-digit code to</p>
                  <span className="inline-block rounded-full bg-slate-100 px-3.5 py-1 text-xs font-bold text-slate-800 border border-slate-200">
                    {maskEmail(email)}
                  </span>
                </div>

                {infoMessage && !error && (
                  <div className="flex items-start space-x-2 rounded-2xl bg-sky-50/90 p-3 text-xs text-sky-700 border border-sky-200">
                    <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{infoMessage}</span>
                  </div>
                )}

                {error && (
                  <div className="flex items-start space-x-2 rounded-2xl bg-rose-50/90 p-3 text-xs text-rose-600 border border-rose-200 animate-shake">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleVerifyOtpSubmit} className="space-y-5">
                  <OtpInput
                    value={otp}
                    onChange={(val) => {
                      setOtp(val);
                      if (error) setError('');
                    }}
                    disabled={loadingState !== 'idle'}
                    hasError={Boolean(error)}
                    onComplete={(completeOtp) => setOtp(completeOtp)}
                  />

                  <button
                    type="submit"
                    disabled={loadingState !== 'idle' || otp.length !== 6}
                    className="btn-primary w-full py-3.5 text-xs sm:text-sm font-bold shadow-md shadow-primary-200"
                  >
                    {loadingState === 'verifying' ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Verifying OTP...
                      </>
                    ) : (
                      <>
                        Verify & Sign In
                        <CheckCircle className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </button>
                </form>

                <div className="flex flex-col items-center space-y-2 border-t border-slate-200/60 pt-3">
                  {cooldown > 0 ? (
                    <p className="text-xs text-slate-500">
                      Didn't receive code?{' '}
                      <span className="font-bold text-slate-800">Resend in {cooldown}s</span>
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResendClick}
                      disabled={loadingState !== 'idle'}
                      className="inline-flex items-center text-xs font-bold text-primary-600 hover:underline"
                    >
                      <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${loadingState === 'resending' ? 'animate-spin' : ''}`} />
                      {loadingState === 'resending' ? 'Sending...' : 'Resend OTP'}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleBackToCredentials}
                    className="inline-flex items-center text-xs font-medium text-slate-500 hover:text-slate-800 transition"
                  >
                    <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
                    Change email
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: SUCCESS */}
            {step === 'SUCCESS' && (
              <div className="py-8 text-center space-y-4 animate-fadeIn">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 animate-bounce">
                  <CheckCircle className="h-10 w-10" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">✓ Verification Successful</h3>
                <p className="text-xs text-slate-500">Signing you in to your dashboard...</p>
                <div className="flex justify-center pt-2">
                  <Loader2 className="h-6 w-6 text-primary-600 animate-spin" />
                </div>
              </div>
            )}

            <div />
          </div>

          {/* Right Column: Architectural Visual Card */}
          <div className="hidden lg:flex lg:col-span-5 bg-navy-900 text-white p-8 flex-col justify-between relative overflow-hidden bg-grid-dark">
            <div className="relative z-10 space-y-6">
              <div className="flex items-center space-x-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-white">
                  <Building className="h-5 w-5" />
                </div>
                <span className="text-lg font-bold tracking-tight">AuraReal AI</span>
              </div>

              <div className="space-y-3 pt-6">
                <h3 className="text-2xl font-extrabold leading-snug">
                  Smart Real Estate Valuation & AI Risk Analysis.
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Join thousands of property sellers, buyers, and registrars managing listings with high precision.
                </p>
              </div>

              <div className="space-y-3 pt-4 border-t border-slate-800 text-xs">
                <div className="flex items-center space-x-3 text-slate-200">
                  <TrendingUp className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>Real-time ROI & Yield benchmarks</span>
                </div>
                <div className="flex items-center space-x-3 text-slate-200">
                  <Award className="h-4 w-4 text-primary-400 shrink-0" />
                  <span>Verified Registrar documentation check</span>
                </div>
              </div>
            </div>

            <div className="relative z-10 rounded-2xl bg-white/10 backdrop-blur-md p-4 border border-white/10 mt-8">
              <p className="text-[11px] text-slate-200 leading-relaxed font-medium">
                "The instant AI document scanning and yield rating saved us weeks during property due diligence."
              </p>
            </div>
          </div>

        </div>
      </main>
    </PageBackground>
  );
};

export default Login;
