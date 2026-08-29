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
        <div className="w-full max-w-4xl rounded-3xl glass-card-dark shadow-soft-lg grid grid-cols-1 lg:grid-cols-12 overflow-hidden border border-slate-700/60">
          
          {/* Left Column: Form & OTP Controls */}
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between space-y-6">
            
            {/* Step Progress Bar */}
            <div className="flex items-center justify-between border-b border-slate-700/50 pb-4">
              <div className="flex items-center space-x-2">
                <div className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                  step === 'FORM' ? 'bg-cyan-500 text-white' : 'bg-emerald-500 text-white'
                }`}>
                  {step !== 'FORM' ? <Check className="h-3.5 w-3.5" /> : '1'}
                </div>
                <span className={`text-xs font-bold ${step === 'FORM' ? 'text-slate-100' : 'text-slate-400'}`}>
                  Credentials
                </span>
              </div>

              <span className="text-slate-600 text-xs">→</span>

              <div className="flex items-center space-x-2">
                <div className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                  step === 'OTP' ? 'bg-cyan-500 text-white' : step === 'SUCCESS' ? 'bg-emerald-500 text-white' : 'bg-slate-800 text-slate-500'
                }`}>
                  {step === 'SUCCESS' ? <Check className="h-3.5 w-3.5" /> : '2'}
                </div>
                <span className={`text-xs font-bold ${step === 'OTP' ? 'text-slate-100' : 'text-slate-400'}`}>
                  Verify OTP
                </span>
              </div>

              <span className="text-slate-600 text-xs">→</span>

              <div className="flex items-center space-x-2">
                <div className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                  step === 'SUCCESS' ? 'bg-emerald-500 text-white' : 'bg-slate-800 text-slate-500'
                }`}>
                  3
                </div>
                <span className={`text-xs font-bold ${step === 'SUCCESS' ? 'text-slate-100' : 'text-slate-400'}`}>
                  Complete
                </span>
              </div>
            </div>

            {/* STEP 1: CREDENTIALS FORM */}
            {step === 'FORM' && (
              <div className="animate-fadeIn space-y-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">Welcome Back</h2>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    Sign in to access your portfolio, listings, and AI tools.
                  </p>
                </div>

                {error && (
                  <div className="flex items-start space-x-2.5 rounded-2xl bg-rose-950/60 p-4 text-xs sm:text-sm text-rose-300 border border-rose-500/30 animate-shake">
                    <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleLoginSubmit} className="space-y-5">
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none z-10" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@example.com"
                        className="input-dark pl-11"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none z-10" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="input-dark pl-11 pr-11"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 p-1 z-10 rounded-lg transition"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Demo Role Selector */}
                  <div className="rounded-2xl bg-cyan-500/10 p-3.5 border border-cyan-500/20 space-y-1.5">
                    <label className="flex items-center text-[11px] font-bold text-cyan-400 tracking-wider uppercase">
                      <Sparkles className="mr-1.5 h-3.5 w-3.5 text-cyan-400" />
                      Demo Role Override
                    </label>
                    <select
                      value={selectedRole}
                      onChange={(e) => setSelectedRole(e.target.value)}
                      className="w-full h-10 rounded-xl border border-slate-700 bg-navy-950 px-3 text-xs font-semibold text-slate-200 outline-none focus:border-cyan-400"
                    >
                      <option value="USER">Standard User (Owner/Seller)</option>
                      <option value="REGISTRAR">Registrar (Verification Officer)</option>
                      <option value="ADMIN">Administrator (Full Access)</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={loadingState !== 'idle'}
                    className="btn-cyan w-full h-12 text-xs sm:text-sm font-bold shadow-glow-cyan"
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

                <p className="text-center text-xs text-slate-400 pt-1">
                  Don't have an account?{' '}
                  <Link to="/register" className="font-bold text-cyan-400 hover:underline">
                    Create an account
                  </Link>
                </p>
              </div>
            )}

            {/* STEP 2: OTP VERIFICATION */}
            {step === 'OTP' && (
              <div className="animate-fadeIn space-y-6">
                <div className="text-center space-y-2">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 mb-1">
                    <ShieldCheck className="h-6 w-6" />
                  </div>
                  <h2 className="text-2xl font-extrabold text-slate-100">Verify your email</h2>
                  <p className="text-xs text-slate-400">We've sent a 6-digit code to</p>
                  <span className="inline-block rounded-full bg-navy-900 px-3.5 py-1 text-xs font-bold text-cyan-400 border border-slate-700">
                    {maskEmail(email)}
                  </span>
                </div>

                {infoMessage && !error && (
                  <div className="flex items-start space-x-2 rounded-2xl bg-cyan-500/10 p-3 text-xs text-cyan-300 border border-cyan-500/30">
                    <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-cyan-400" />
                    <span>{infoMessage}</span>
                  </div>
                )}

                {error && (
                  <div className="flex items-start space-x-2 rounded-2xl bg-rose-950/60 p-3 text-xs text-rose-300 border border-rose-500/30 animate-shake">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleVerifyOtpSubmit} className="space-y-6">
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
                    className="btn-cyan w-full h-12 text-xs sm:text-sm font-bold shadow-glow-cyan"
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

                <div className="flex flex-col items-center space-y-2 border-t border-slate-700/50 pt-4">
                  {cooldown > 0 ? (
                    <p className="text-xs text-slate-400">
                      Didn't receive code?{' '}
                      <span className="font-bold text-slate-200">Resend in {cooldown}s</span>
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResendClick}
                      disabled={loadingState !== 'idle'}
                      className="inline-flex items-center text-xs font-bold text-cyan-400 hover:underline"
                    >
                      <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${loadingState === 'resending' ? 'animate-spin' : ''}`} />
                      {loadingState === 'resending' ? 'Sending...' : 'Resend OTP'}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleBackToCredentials}
                    className="inline-flex items-center text-xs font-medium text-slate-400 hover:text-slate-200 transition"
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
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 animate-bounce">
                  <CheckCircle className="h-10 w-10" />
                </div>
                <h3 className="text-xl font-bold text-slate-100">✓ Verification Successful</h3>
                <p className="text-xs text-slate-400">Signing you in to your dashboard...</p>
                <div className="flex justify-center pt-2">
                  <Loader2 className="h-6 w-6 text-cyan-400 animate-spin" />
                </div>
              </div>
            )}

            <div />
          </div>

          {/* Right Column: Architectural Visual Card */}
          <div className="hidden lg:flex lg:col-span-5 bg-navy-950 text-white p-8 flex-col justify-between relative overflow-hidden bg-grid-dark border-l border-slate-800">
            <div className="relative z-10 space-y-6">
              <div className="flex items-center space-x-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                  <Building className="h-5 w-5" />
                </div>
                <span className="text-lg font-bold tracking-tight">AuraReal AI</span>
              </div>

              <div className="space-y-3 pt-6">
                <h3 className="text-2xl font-extrabold leading-snug">
                  Smart Real Estate Valuation & AI Risk Analysis.
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Join thousands of property sellers, buyers, and registrars managing listings with high precision.
                </p>
              </div>

              <div className="space-y-3 pt-4 border-t border-slate-800 text-xs">
                <div className="flex items-center space-x-3 text-slate-300">
                  <TrendingUp className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>Real-time ROI & Yield benchmarks</span>
                </div>
                <div className="flex items-center space-x-3 text-slate-300">
                  <Award className="h-4 w-4 text-cyan-400 shrink-0" />
                  <span>Verified Registrar documentation check</span>
                </div>
              </div>
            </div>

            <div className="relative z-10 rounded-2xl bg-slate-900/80 backdrop-blur-md p-4 border border-slate-800 mt-8">
              <p className="text-[11px] text-slate-300 leading-relaxed font-medium">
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
