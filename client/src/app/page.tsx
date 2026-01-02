'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  MessageSquare, Shield, Clock, Zap, 
  Smartphone, Users, Brain, Sparkles 
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { AuthModal } from '@/components/auth/AuthModal';
import { ChatInterface } from '@/components/chat/ChatInterface';
import { Sidebar } from '@/components/layout/Sidebar';
import { useAuth } from '@/contexts/AuthContext';

export default function Home() {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="h-12 w-12 bg-accent-blue/20 rounded-xl" />
          <div className="h-4 w-32 bg-background-secondary rounded" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        {/* Hero Section */}
        <div className="min-h-screen bg-gradient-to-b from-background-primary to-background-secondary">
          {/* Navigation */}
          <nav className="container mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-8 w-8 text-accent-blue" />
                <span className="text-xl font-semibold">Zapchat</span>
              </div>
              <div className="flex items-center gap-4">
                <Button variant="ghost" onClick={() => setShowAuthModal(true)}>
                  Sign In
                </Button>
                <Button onClick={() => setShowAuthModal(true)}>
                  Get Started
                </Button>
              </div>
            </div>
          </nav>

          {/* Hero Content */}
          <main className="container mx-auto px-6 py-16">
            <div className="max-w-6xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center space-y-8"
              >
                {/* Badge */}
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-accent-blue/10 rounded-full">
                  <Sparkles className="h-4 w-4 text-accent-blue" />
                  <span className="text-sm font-medium text-accent-blue">
                    Apple-inspired design • Privacy-first
                  </span>
                </div>

                {/* Main Heading */}
                <h1 className="heading-1 max-w-3xl mx-auto">
                  Chat without phone numbers.
                  <span className="block text-gradient">Private, scheduled, intelligent.</span>
                </h1>

                {/* Description */}
                <p className="text-xl text-text-secondary max-w-2xl mx-auto">
                  A calm communication system where identity is flexible, messages behave intelligently, 
                  and privacy is the default — not an option.
                </p>

                {/* CTA Buttons */}
                <div className="flex items-center justify-center gap-4 pt-8">
                  <Button size="lg" onClick={() => setShowAuthModal(true)}>
                    Start Chatting Free
                  </Button>
                  <Button variant="secondary" size="lg">
                    <Smartphone className="mr-2 h-5 w-5" />
                    See Demo
                  </Button>
                </div>

                {/* Features Grid */}
                <div className="grid md:grid-cols-4 gap-6 pt-16">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="card p-6 text-center"
                  >
                    <div className="p-3 bg-accent-blue/10 rounded-xl w-fit mx-auto mb-4">
                      <Shield className="h-6 w-6 text-accent-blue" />
                    </div>
                    <h3 className="font-semibold mb-2">Privacy First</h3>
                    <p className="text-sm text-text-secondary">
                      No phone numbers. End-to-end encrypted. Identity optional.
                    </p>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="card p-6 text-center"
                  >
                    <div className="p-3 bg-accent-green/10 rounded-xl w-fit mx-auto mb-4">
                      <Clock className="h-6 w-6 text-accent-green" />
                    </div>
                    <h3 className="font-semibold mb-2">Guaranteed Scheduling</h3>
                    <p className="text-sm text-text-secondary">
                      Messages deliver even when you're offline. Server-committed execution.
                    </p>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="card p-6 text-center"
                  >
                    <div className="p-3 bg-accent-purple/10 rounded-xl w-fit mx-auto mb-4">
                      <Brain className="h-6 w-6 text-accent-purple" />
                    </div>
                    <h3 className="font-semibold mb-2">Intelligent Messages</h3>
                    <p className="text-sm text-text-secondary">
                      AI-powered assistance. Mood-based status. Memory vault.
                    </p>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="card p-6 text-center"
                  >
                    <div className="p-3 bg-accent-yellow/10 rounded-xl w-fit mx-auto mb-4">
                      <Users className="h-6 w-6 text-accent-yellow" />
                    </div>
                    <h3 className="font-semibold mb-2">Flexible Identity</h3>
                    <p className="text-sm text-text-secondary">
                      Username, email, OAuth, QR, guest, or anonymous. You choose.
                    </p>
                  </motion.div>
                </div>
              </motion.div>
            </div>
          </main>

          {/* Footer */}
          <footer className="border-t border-white/10 mt-16">
            <div className="container mx-auto px-6 py-8">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-6 w-6 text-accent-blue" />
                  <span className="font-semibold">Zapchat</span>
                </div>
                <p className="text-sm text-text-tertiary text-center">
                  A communication system that remembers, protects, and delivers — even when you're gone.
                </p>
                <div className="text-sm text-text-tertiary">
                  © {new Date().getFullYear()} Zapchat. All rights reserved.
                </div>
              </div>
            </div>
          </footer>
        </div>

        <AuthModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
        />
      </>
    );
  }

  // Authenticated view
  return (
    <div className="h-screen flex overflow-hidden bg-background-primary">
      <Sidebar />
      <ChatInterface />
    </div>
  );
}