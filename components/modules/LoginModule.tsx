'use client';
import React, { useState } from 'react';
import Image from 'next/image';
import { Lock, User, ArrowRight, Eye, EyeOff, AlertCircle, CheckCircle2 } from 'lucide-react';
import SchoolLogo from '@/components/SchoolLogo';
import campusBg from '@/src/assets/images/school_campus_pupils_1797264011424.jpg';
import type { Profile, SchoolBranding, SchoolDbData } from '@/lib/db';
import { showError, showInfo, showToast } from '@/lib/alerts';

interface LoginModuleProps {
  branding: SchoolBranding;
  onLoginSuccess: (
    profile: Profile,
    token: string,
    serverDb?: SchoolDbData,
    mode?: 'supabase' | 'local',
    configured?: boolean
  ) => void;
}

export default function LoginModule({ branding, onLoginSuccess }: LoginModuleProps) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [forgotNotice, setForgotNotice] = useState('');

  const schoolName = branding?.schoolName?.trim() || 'School Management System';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMsg('');
    setForgotNotice('');

    const cleanId = identifier.trim();
    if (!cleanId || !password) {
      const msg = 'Please enter your username or email and password.';
      setErrorMsg(msg);
      showError('Missing Credentials', msg);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: cleanId, password }),
      });
      const payload = await res.json();

      if (!res.ok || !payload?.profile || !payload?.token) {
        const msg = payload?.error || 'Unable to sign in. Please check your credentials.';
        setErrorMsg(msg);
        showError('Sign In Failed', msg);
        return;
      }

      showToast(`Welcome back, ${payload.profile.full_name}!`, 'success');
      onLoginSuccess(
        payload.profile,
        payload.token,
        payload.db,
        payload.mode,
        payload.configured
      );
    } catch {
      const msg = 'Network error while signing in. Please try again.';
      setErrorMsg(msg);
      showError('Connection Error', msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = () => {
    setErrorMsg('');
    const msg = 'Contact your System Administrator to reset or re-issue your login credentials.';
    setForgotNotice(msg);
    showInfo('Password Recovery', msg);
  };

  return (
    <div className="min-h-[100dvh] w-full flex flex-col justify-between relative overflow-hidden bg-slate-950">
      {/* Background School Campus & Pupils Photo */}
      <div className="absolute inset-0 z-0">
        <Image
          src={campusBg}
          alt="Secondary school campus with pupils"
          fill
          priority
          referrerPolicy="no-referrer"
          className="object-cover object-center scale-[1.01]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/45 via-slate-950/30 to-slate-950/65" />
      </div>

      {/* Compact Transparent Frosted Glass Login Card */}
      <main className="flex-1 flex items-center justify-center px-4 py-8 relative z-10">
        <div className="w-full max-w-[370px] rounded-2xl bg-slate-950/35 backdrop-blur-xl border border-white/25 ring-1 ring-white/10 shadow-[0_24px_60px_rgba(2,6,23,0.55)] px-6 py-7 sm:px-7">
          {/* Replaceable School Logo */}
          <div className="flex justify-center mb-3.5">
            <SchoolLogo
              logoUrl={branding?.logoDataUrl}
              schoolName={schoolName}
              size="lg"
            />
          </div>

          {/* Heading */}
          <div className="text-center mb-5">
            <h1 className="text-lg font-bold text-white tracking-tight text-balance leading-snug drop-shadow-xs">
              {schoolName}
            </h1>
            <p className="text-xs text-sky-100/80 mt-1">Sign in to your account</p>
          </div>

          {/* Feedback Messages */}
          {errorMsg && (
            <div className="mb-3.5 p-2.5 rounded-xl bg-rose-500/20 backdrop-blur-md border border-rose-300/35 text-rose-100 text-[11px] font-medium flex items-start gap-2">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-rose-300" />
              <span>{errorMsg}</span>
            </div>
          )}

          {forgotNotice && (
            <div className="mb-3.5 p-2.5 rounded-xl bg-sky-500/20 backdrop-blur-md border border-sky-300/35 text-sky-100 text-[11px] font-medium flex items-start gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-sky-300" />
              <span>{forgotNotice}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-3.5">
            {/* Username or Email */}
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-sky-300">
                <User className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Username or Email"
                aria-label="Username or Email"
                autoComplete="username"
                className="w-full pl-10 pr-3.5 py-2.5 bg-white/15 hover:bg-white/20 focus:bg-white/20 border border-white/25 focus:border-sky-400 rounded-xl text-xs text-white placeholder:text-slate-200/70 focus:outline-none focus:ring-2 focus:ring-sky-400/40 transition-all backdrop-blur-md"
                required
              />
            </div>

            {/* Password */}
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-sky-300">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                aria-label="Password"
                autoComplete="current-password"
                className="w-full pl-10 pr-10 py-2.5 bg-white/15 hover:bg-white/20 focus:bg-white/20 border border-white/25 focus:border-sky-400 rounded-xl text-xs text-white placeholder:text-slate-200/70 focus:outline-none focus:ring-2 focus:ring-sky-400/40 transition-all backdrop-blur-md"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-200/80 hover:text-white cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>

            {/* Remember me & Forgot Password */}
            <div className="flex items-center justify-between text-[11px] pt-0.5">
              <label className="flex items-center gap-1.5 cursor-pointer text-slate-200/90 select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-white/40 bg-white/15 text-[#0284c7] focus:ring-[#0284c7] w-3.5 h-3.5 cursor-pointer"
                />
                <span>Remember me</span>
              </label>
              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-sky-300 hover:text-sky-200 hover:underline font-medium cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>

            {/* System Blue Login Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-1 bg-[#0284c7] hover:bg-[#0369a1] disabled:opacity-70 active:scale-[0.99] text-white font-bold py-2.5 rounded-xl shadow-lg shadow-sky-950/40 border border-sky-400/30 transition-all flex items-center justify-center gap-2 text-xs cursor-pointer"
            >
              <span>{isSubmitting ? 'Signing in...' : 'Login'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </main>

      {/* Bottom Translucent Glass Footer */}
      <footer className="bg-slate-950/55 backdrop-blur-md border-t border-white/15 py-2.5 px-4 sm:px-6 relative z-10">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-2">
          <SchoolLogo
            logoUrl={branding?.logoDataUrl}
            schoolName={schoolName}
            size="sm"
          />
          <span className="text-xs text-slate-200 font-medium tracking-wide truncate">
            {schoolName}
          </span>
        </div>
      </footer>
    </div>
  );
}
