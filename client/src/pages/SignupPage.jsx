import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Compass, Lock, Mail, User, ArrowRight } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import GoogleSignInModal from '../components/GoogleSignInModal';

const signupSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters long')
});

export default function SignupPage() {
  const { signup, loginWithGoogle, loading } = useAuthStore();
  const navigate = useNavigate();
  const [authError, setAuthError] = useState(null);
  const [isGoogleModalOpen, setIsGoogleModalOpen] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(signupSchema)
  });

  const onSubmit = async (data) => {
    setAuthError(null);
    try {
      await signup(data.name, data.email, data.password, 'VISITOR');
      navigate('/monasteries');
    } catch (err) {
      setAuthError(err.message);
    }
  };

  const handleGoogleSuccess = async (googleUser) => {
    setIsGoogleModalOpen(false);
    setAuthError(null);
    try {
      const user = await loginWithGoogle(googleUser);
      if (user?.role === 'ADMIN') {
        navigate('/admin');
      } else {
        navigate('/monasteries');
      }
    } catch (err) {
      setAuthError(err.message);
    }
  };

  return (
    <div className="max-w-md mx-auto py-12 px-4 space-y-6 animate-fadeIn">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-[#6b1426] border border-[#d4af37]/40 flex items-center justify-center mx-auto shadow-xl">
          <Compass className="w-6 h-6 text-[#d4af37]" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-heading font-bold text-white">
          Join Monastery360
        </h1>
        <p className="text-xs text-[#a89b8d]">
          Create an account to explore 360° virtual sanctuaries and sacred cultural archives.
        </p>
      </div>

      <div className="bg-[#14110f] border border-[#2a221b] rounded-2xl p-6 sm:p-8 shadow-2xl space-y-5">
        {authError && (
          <div className="p-3 bg-red-950/60 border border-red-800 rounded-xl text-xs text-red-200">
            {authError}
          </div>
        )}

        {/* ChatGPT Style "Sign in with Google" / "Continue with Google" Button */}
        <button
          type="button"
          onClick={() => setIsGoogleModalOpen(true)}
          className="w-full py-3 px-4 bg-white hover:bg-neutral-100 text-neutral-800 font-semibold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-3 active:scale-[0.98]"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          <span>Continue with Google</span>
        </button>

        {/* OR Divider */}
        <div className="relative flex items-center justify-center my-4">
          <div className="w-full border-t border-[#2e261f]"></div>
          <span className="bg-[#14110f] px-3 text-[11px] font-semibold text-[#8a7f72] uppercase tracking-wider absolute">
            OR
          </span>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#d8cfc4] mb-1.5">
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#a89b8d] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                {...register('name')}
                placeholder="Enter your name"
                className="w-full bg-[#1e1a17] text-white text-xs pl-9 pr-3.5 py-2.5 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37]"
              />
            </div>
            {errors.name && (
              <p className="text-[11px] text-red-400 mt-1">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#d8cfc4] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#a89b8d] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                {...register('email')}
                placeholder="Enter your email"
                className="w-full bg-[#1e1a17] text-white text-xs pl-9 pr-3.5 py-2.5 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37]"
              />
            </div>
            {errors.email && (
              <p className="text-[11px] text-red-400 mt-1">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#d8cfc4] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#a89b8d] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                {...register('password')}
                placeholder="At least 6 characters"
                className="w-full bg-[#1e1a17] text-white text-xs pl-9 pr-3.5 py-2.5 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37]"
              />
            </div>
            {errors.password && (
              <p className="text-[11px] text-red-400 mt-1">{errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-gradient-to-r from-[#6b1426] via-[#85182f] to-[#d4af37] text-white font-semibold text-xs rounded-xl hover:brightness-110 shadow-lg disabled:opacity-50 transition flex items-center justify-center gap-2 active:scale-[0.98]"
          >
            <span>{loading ? 'Creating Account...' : 'Register'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-2 text-center text-xs text-[#a89b8d]">
          Already have an account?{' '}
          <Link to="/login" className="text-[#d4af37] font-semibold hover:underline">
            Sign In Here
          </Link>
        </div>
      </div>

      {/* Google Sign-In Modal */}
      <GoogleSignInModal
        isOpen={isGoogleModalOpen}
        onClose={() => setIsGoogleModalOpen(false)}
        onSelectGoogleAccount={handleGoogleSuccess}
      />
    </div>
  );
}
