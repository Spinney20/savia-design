import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LoginSchema, type LoginInput } from '@ssm/shared';
import { useLogin } from '@/hooks/use-auth';
import { useAuthStore } from '@/stores/auth.store';
import { Button, Input } from '@/components/ui';
import { useThemeStore } from '@/stores';
import { Eye, EyeOff, CheckCircle2, AlertTriangle, Moon, Sun } from 'lucide-react';
import { motion } from 'framer-motion';

const features = [
  'Inspecții SSM și verificări de conformitate',
  'Raportare și rezolvare probleme pe teren',
  'Instructaje și traininguri obligatorii (Legea 319)',
];

export default function LoginPage() {
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const login = useLogin();
  const { theme, toggleTheme } = useThemeStore();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm<LoginInput>({
    resolver: zodResolver(LoginSchema),
  });

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const onSubmit = (data: LoginInput) => {
    setError('');
    login.mutate(data, {
      onSuccess: () => navigate('/dashboard', { replace: true }),
      onError: () => setError('Email sau parolă incorectă'),
    });
  };

  return (
    <div className="flex min-h-screen">
      {/* LEFT PANEL — Dark branding */}
      <div className="relative hidden lg:flex lg:w-1/2 xl:w-[55%] flex-col justify-between overflow-hidden bg-gradient-to-br from-gray-900 via-primary-950 to-gray-900 p-12 text-white">
        {/* Grid pattern */}
        <div className="absolute inset-0 overflow-hidden opacity-[0.15]">
          <svg className="absolute h-full w-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-primary-400" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        {/* Gradient orbs */}
        <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-gradient-to-br from-primary-500/20 to-primary-300/10 blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-48 h-48 rounded-full bg-gradient-to-br from-primary-400/15 to-primary-600/5 blur-3xl" />

        {/* Decorative lines */}
        <div className="absolute top-20 right-12 w-32 h-px bg-gradient-to-r from-transparent via-primary-400/40 to-transparent" />
        <div className="absolute bottom-32 left-8 w-24 h-px bg-gradient-to-r from-transparent via-primary-400/30 to-transparent" />
        <div className="absolute top-1/2 right-20 w-px h-24 bg-gradient-to-b from-transparent via-primary-400/30 to-transparent" />

        {/* Top — Logo */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 flex items-center gap-4"
        >
          <img src="/src/assets/logo-white.png" alt="Viarom" className="h-14" />
        </motion.div>

        {/* Center — Tagline */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 -mt-12 space-y-4"
        >
          <h2 className="text-4xl font-bold leading-tight tracking-tight font-display xl:text-5xl">
            Securitate și<br />
            sănătate în <span className="bg-gradient-to-r from-primary-300 to-primary-100 bg-clip-text text-transparent">muncă</span>
          </h2>
          <p className="max-w-md text-lg text-gray-400">
            Inspecții, instructaje, raportări și conformitate, totul într-un singur loc.
          </p>
        </motion.div>

        {/* Bottom — Features */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 space-y-3"
        >
          {features.map((feature) => (
            <div key={feature} className="flex items-center gap-3">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-500/20">
                <CheckCircle2 className="h-4 w-4 text-primary-300" />
              </div>
              <span className="text-sm font-medium text-gray-300">{feature}</span>
            </div>
          ))}
        </motion.div>
      </div>

      {/* RIGHT PANEL — Login Form */}
      <div className="relative flex w-full flex-col items-center justify-center bg-gray-50 dark:bg-gray-950 px-6 py-12 lg:w-1/2 xl:w-[45%]">
        {/* Theme toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          className="absolute right-4 top-4 p-2.5 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-gray-200/60 dark:hover:bg-gray-800 transition-colors"
          aria-label={theme === 'light' ? 'Activează modul întunecat' : 'Activează modul luminos'}
        >
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        {/* Mobile-only header */}
        <div className="mb-8 flex flex-col items-center lg:hidden">
          <img src="/src/assets/logo-white.png" alt="Viarom" className="h-8 dark:block hidden" />
          <img src="/src/assets/logo-white.png" alt="Viarom" className="h-8 dark:hidden invert" />
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Sistem de Management SSM</p>
        </div>

        {/* Login card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-sm lg:max-w-md"
        >
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-elevated border border-gray-100 dark:border-gray-800 p-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 font-display mb-1">Autentificare</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Introduceți datele de acces</p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              {error && (
                <div className="rounded-xl bg-danger-50 border border-danger-100 px-4 py-3 text-sm font-medium text-danger flex items-center gap-2">
                  <AlertTriangle size={16} />
                  {error}
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                <input
                  id="email"
                  type="email"
                  placeholder="email@companie.ro"
                  autoFocus
                  className="w-full h-11 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 outline-none transition-all duration-200 hover:border-gray-300 dark:hover:border-gray-600 focus:border-primary focus:ring-2 focus:ring-primary-100 dark:focus:ring-primary-900"
                  {...register('email')}
                />
                {errors.email && <p className="text-xs text-danger mt-1" role="alert">{errors.email.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Parolă</label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Introduceți parola"
                    className="w-full h-11 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 pr-11 text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 outline-none transition-all duration-200 hover:border-gray-300 dark:hover:border-gray-600 focus:border-primary focus:ring-2 focus:ring-primary-100 dark:focus:ring-primary-900"
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-0 top-0 h-11 w-11 flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                    aria-label={showPassword ? 'Ascunde parola' : 'Arată parola'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && <p className="text-xs text-danger mt-1" role="alert">{errors.password.message}</p>}
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={login.isPending}
                className="w-full"
              >
                Autentificare
              </Button>
            </form>

            <div className="mt-4 text-center">
              <Link to="/forgot-password" className="text-sm text-gray-500 hover:text-primary transition-colors">
                Ați uitat parola?
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
