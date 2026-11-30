import React, { useState } from 'react';
import { Lock, Mail, AlertCircle, Loader2, ArrowLeft, ShieldCheck, ExternalLink, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { isFirebaseConfigured, firebaseConfig } from '../firebase/firebase';

export default function AdminLogin({ onExit, onLoginSuccess }) {
  const { login, requestPasswordReset, loading: authLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [error, setError] = useState(null);
  const [errorConsoleUrl, setErrorConsoleUrl] = useState(null);
  const [resetMessage, setResetMessage] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      setErrorConsoleUrl(null);
      return;
    }

    setSubmitting(true);
    setError(null);
    setErrorConsoleUrl(null);
    setResetMessage(null);

    try {
      await login(email.trim(), password);
      onLoginSuccess?.();
    } catch (err) {
      setError(err.message || 'Login failed. Please verify your credentials.');
      setErrorConsoleUrl(err.consoleUrl || null);
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      setError('Enter your staff email address first to receive a password reset link.');
      setErrorConsoleUrl(null);
      return;
    }
    setResetting(true);
    setError(null);
    setErrorConsoleUrl(null);
    setResetMessage(null);
    try {
      await requestPasswordReset(email.trim());
      setResetMessage(`Password reset link sent to ${email.trim()}. Check your inbox.`);
    } catch (err) {
      setError(err.message || 'Unable to send reset email.');
      setErrorConsoleUrl(err.consoleUrl || null);
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="min-h-screen bg-paint-surface flex flex-col justify-center items-center px-4 py-12 relative">
      {/* Back to Site Button */}
      <div className="absolute top-6 left-6">
        <button
          onClick={onExit}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-paint-border text-xs font-bold text-paint-charcoal hover:bg-paint-surfaceAlt shadow-2xs transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to DA Traders</span>
        </button>
      </div>

      <div className="max-w-md w-full bg-white rounded-4xl p-8 sm:p-10 border border-paint-border shadow-card space-y-6">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-[#821400]/10 text-paint-terracotta flex items-center justify-center mx-auto border border-paint-terracotta/20">
            <Lock className="w-7 h-7" />
          </div>
          <div>
            <h2 className="font-display font-extrabold text-2xl text-paint-charcoal">
              Staff Portal
            </h2>
            <p className="text-xs text-paint-muted mt-1">
              Sign in to manage gallery photos, reviews, contacts, Google Maps, services, and website content.
            </p>
          </div>
        </div>

        {!isFirebaseConfigured && (
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs space-y-1">
            <span className="font-bold flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-amber-600" />
              Developer / Demo Mode Active
            </span>
            <p className="text-[11px] leading-relaxed">
              Firebase credentials not detected in <code>.env</code>. You can log in with demo credentials:
              <br />
              <strong>Email:</strong> <code>admin@datraders.com</code>
              <br />
              <strong>Password:</strong> <code>admin1234</code>
            </p>
          </div>
        )}

        {resetMessage && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>{resetMessage}</span>
          </div>
        )}

        {error && (
          <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs space-y-2">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{error}</span>
            </div>
            {errorConsoleUrl && (
              <a
                href={errorConsoleUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-bold text-red-800 underline hover:text-red-950 pl-6"
              >
                <span>Open Firebase Authentication Setup ({firebaseConfig?.projectId})</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-paint-charcoal block">
              Staff Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-paint-muted absolute left-3.5 top-3.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@datraders.com"
                className="w-full pl-10 pr-4 py-3 rounded-2xl bg-paint-surfaceAlt text-xs sm:text-sm text-paint-charcoal border border-paint-border focus:outline-none focus:border-paint-terracotta"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-paint-charcoal block">
                Password
              </label>
              {isFirebaseConfigured && (
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  disabled={resetting}
                  className="text-[11px] font-bold text-paint-terracotta hover:underline disabled:opacity-60"
                >
                  {resetting ? 'Sending...' : 'Forgot password?'}
                </button>
              )}
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-paint-muted absolute left-3.5 top-3.5" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-11 py-3 rounded-2xl bg-paint-surfaceAlt text-xs sm:text-sm text-paint-charcoal border border-paint-border focus:outline-none focus:border-paint-terracotta"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-paint-muted hover:text-paint-charcoal focus:outline-none transition-colors"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || authLoading}
            className="w-full py-3.5 rounded-2xl bg-paint-terracotta hover:bg-[#5E0E00] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition-all disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Signing In...</span>
              </>
            ) : (
              <span>Sign In to Dashboard</span>
            )}
          </button>
        </form>

        <div className="pt-2 text-center">
          <span className="text-[11px] text-paint-muted">
            DA Traders Administration · Restricted Access
          </span>
        </div>
      </div>
    </div>
  );
}
