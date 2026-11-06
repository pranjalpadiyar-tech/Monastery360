import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Compass, Lock, Mail, User, Shield, ArrowRight } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';

const signupSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters long'),
  role: z.enum(['VISITOR', 'ADMIN'])
});

export default function SignupPage() {
  const { signup, loading } = useAuthStore();
  const navigate = useNavigate();
  const [authError, setAuthError] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      role: 'VISITOR'
    }
  });

  const onSubmit = async (data) => {
    setAuthError(null);
    try {
      await signup(data.name, data.email, data.password, data.role);
      navigate('/monasteries');
    } catch (err) {
      setAuthError(err.message);
    }
  };

  return (
    <div className="max-w-md mx-auto py-12 px-4 space-y-6">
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
                placeholder="Tenzing Norbu"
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
                placeholder="tenzing@monastery360.org"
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

          <div>
            <label className="block text-xs font-semibold text-[#d8cfc4] mb-1.5">
              Account Role
            </label>
            <div className="relative">
              <Shield className="w-4 h-4 text-[#a89b8d] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <select
                {...register('role')}
                className="w-full bg-[#1e1a17] text-white text-xs pl-9 pr-3.5 py-2.5 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37]"
              >
                <option value="VISITOR">Visitor (General Explorer)</option>
                <option value="ADMIN">Heritage Administrator (Full CRUD Access)</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-gradient-to-r from-[#6b1426] via-[#85182f] to-[#d4af37] text-white font-semibold text-xs rounded-xl hover:brightness-110 shadow-lg disabled:opacity-50 transition flex items-center justify-center gap-2"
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
    </div>
  );
}
