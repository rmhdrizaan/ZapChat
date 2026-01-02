import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MessageSquare, Mail, User, Key, QrCode, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';

type AuthMode = 'login' | 'register' | 'qr' | 'guest';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [showPassword, setShowPassword] = useState(false);
  const { login, register, loginWithQR } = useAuth();

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    displayName: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (mode === 'login') {
      await login(formData.username, formData.password);
    } else if (mode === 'register') {
      await register({
        username: formData.username,
        email: formData.email,
        password: formData.password,
        displayName: formData.displayName,
      });
    } else if (mode === 'qr') {
      await loginWithQR();
    } else if (mode === 'guest') {
      // Handle guest login
      onClose();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          onClick={onClose}
        />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-md"
        >
          <div className="glass-elevated rounded-2xl p-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="heading-2 text-gradient">
                  {mode === 'login' && 'Welcome Back'}
                  {mode === 'register' && 'Create Account'}
                  {mode === 'qr' && 'Scan QR Code'}
                  {mode === 'guest' && 'Guest Chat'}
                </h2>
                <p className="text-text-secondary mt-1">
                  {mode === 'login' && 'Sign in to your Zapchat account'}
                  {mode === 'register' && 'Join the private communication network'}
                  {mode === 'qr' && 'Pair with another device'}
                  {mode === 'guest' && 'Start a temporary chat'}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="rounded-full"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'login' && (
                <>
                  <Input
                    name="username"
                    placeholder="Username or Email"
                    value={formData.username}
                    onChange={handleInputChange}
                    leftIcon={<User className="h-4 w-4" />}
                    required
                  />
                  <Input
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Password"
                    value={formData.password}
                    onChange={handleInputChange}
                    leftIcon={<Key className="h-4 w-4" />}
                    rightIcon={
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => setShowPassword(!showPassword)}
                        className="h-8 w-8"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </Button>
                    }
                    required
                  />
                </>
              )}

              {mode === 'register' && (
                <>
                  <Input
                    name="displayName"
                    placeholder="Display Name"
                    value={formData.displayName}
                    onChange={handleInputChange}
                    leftIcon={<User className="h-4 w-4" />}
                    required
                  />
                  <Input
                    name="username"
                    placeholder="Username"
                    value={formData.username}
                    onChange={handleInputChange}
                    leftIcon={<User className="h-4 w-4" />}
                    required
                  />
                  <Input
                    name="email"
                    type="email"
                    placeholder="Email (optional)"
                    value={formData.email}
                    onChange={handleInputChange}
                    leftIcon={<Mail className="h-4 w-4" />}
                  />
                  <Input
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Password"
                    value={formData.password}
                    onChange={handleInputChange}
                    leftIcon={<Key className="h-4 w-4" />}
                    rightIcon={
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => setShowPassword(!showPassword)}
                        className="h-8 w-8"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </Button>
                    }
                    required
                  />
                </>
              )}

              {mode === 'qr' && (
                <div className="flex flex-col items-center justify-center p-8 space-y-4">
                  <div className="p-4 bg-white rounded-lg">
                    {/* QR Code Placeholder */}
                    <div className="w-48 h-48 bg-background-secondary flex items-center justify-center">
                      <QrCode className="h-12 w-12 text-text-tertiary" />
                    </div>
                  </div>
                  <p className="text-text-secondary text-center">
                    Scan this QR code with another device to sign in
                  </p>
                </div>
              )}

              {mode === 'guest' && (
                <div className="flex flex-col items-center justify-center p-8 space-y-4">
                  <MessageSquare className="h-16 w-16 text-accent-blue" />
                  <p className="text-text-secondary text-center">
                    Start chatting immediately without an account. 
                    Your chat will be deleted when you leave.
                  </p>
                </div>
              )}

              <Button
                type="submit"
                fullWidth
                className="mt-6"
              >
                {mode === 'login' && 'Sign In'}
                {mode === 'register' && 'Create Account'}
                {mode === 'qr' && 'Generate QR Code'}
                {mode === 'guest' && 'Start Guest Chat'}
              </Button>
            </form>

            {/* Mode Switcher */}
            <div className="mt-8 pt-6 border-t border-white/10">
              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant={mode === 'login' ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => setMode('login')}
                  className={cn(
                    mode === 'login' && 'bg-accent-blue/10 text-accent-blue'
                  )}
                >
                  Sign In
                </Button>
                <Button
                  variant={mode === 'register' ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => setMode('register')}
                  className={cn(
                    mode === 'register' && 'bg-accent-blue/10 text-accent-blue'
                  )}
                >
                  Register
                </Button>
                <Button
                  variant={mode === 'qr' ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => setMode('qr')}
                  className={cn(
                    mode === 'qr' && 'bg-accent-blue/10 text-accent-blue'
                  )}
                >
                  QR Login
                </Button>
                <Button
                  variant={mode === 'guest' ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => setMode('guest')}
                  className={cn(
                    mode === 'guest' && 'bg-accent-blue/10 text-accent-blue'
                  )}
                >
                  Guest Chat
                </Button>
              </div>
            </div>

            {/* Privacy Note */}
            <p className="text-text-tertiary text-xs text-center mt-6">
              By continuing, you agree to our Privacy Policy and Terms of Service.
              We never share your phone number.
            </p>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};