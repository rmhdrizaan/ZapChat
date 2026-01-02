import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, Smile, Paperclip, Clock, Mic, 
  MoreVertical, Search, Users, Shield,
  Calendar, Lock, Zap, Brain
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { MessageBubble } from './MessageBubble';
import { ChatHeader } from './ChatHeader';
import { ScheduledMessageModal } from './ScheduledMessageModal';
import { MoodSelector } from '../user/MoodSelector';
import { useChat } from '@/contexts/ChatContext';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';

interface Message {
  id: string;
  senderId: string;
  content: string;
  timestamp: Date;
  isScheduled?: boolean;
  scheduledFor?: Date;
  status: 'sent' | 'delivered' | 'read';
}

export const ChatInterface: React.FC = () => {
  const { currentChat, sendMessage, scheduledMessages, typingUsers } = useChat();
  const { user } = useAuth();
  const [message, setMessage] = useState('');
  const [showScheduler, setShowScheduler] = useState(false);
  const [showAttachments, setShowAttachments] = useState(false);
  const [showMood, setShowMood] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const messages: Message[] = [
    // Example messages
    {
      id: '1',
      senderId: 'other',
      content: 'Hey there! How are you doing today?',
      timestamp: new Date(Date.now() - 3600000),
      status: 'read'
    },
    {
      id: '2',
      senderId: 'me',
      content: 'I\'m doing great! Just finished working on this new chat app.',
      timestamp: new Date(Date.now() - 1800000),
      status: 'read'
    },
    {
      id: '3',
      senderId: 'other',
      content: 'That sounds amazing! I love the design philosophy.',
      timestamp: new Date(Date.now() - 600000),
      status: 'read'
    }
  ];

  const handleSend = () => {
    if (message.trim()) {
      sendMessage(message);
      setMessage('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleScheduleMessage = (date: Date, message: string) => {
    // Schedule message logic
    setShowScheduler(false);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  if (!currentChat) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <div className="text-center space-y-4 max-w-md">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-accent-blue/20 to-accent-purple/20 blur-3xl" />
            <MessageSquare className="h-16 w-16 text-accent-blue relative z-10 mx-auto" />
          </div>
          <h3 className="heading-2">Welcome to Zapchat</h3>
          <p className="text-text-secondary">
            Select a chat to start messaging, or create a new one.
            Your messages are end-to-end encrypted and private.
          </p>
          <div className="flex items-center justify-center gap-2 pt-4">
            <Shield className="h-4 w-4 text-accent-green" />
            <span className="text-sm text-text-tertiary">
              Privacy by design • No phone numbers • Apple-inspired
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full">
      {/* Chat Header */}
      <ChatHeader chat={currentChat} />

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
        <AnimatePresence>
          {messages.map((msg, index) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <MessageBubble
                message={msg}
                isOwn={msg.senderId === 'me'}
                showAvatar={index === 0 || messages[index - 1]?.senderId !== msg.senderId}
              />
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Typing Indicator */}
        {typingUsers.length > 0 && (
          <div className="flex items-center gap-2 px-4 py-2">
            <div className="flex gap-1">
              <div className="h-2 w-2 bg-accent-blue rounded-full animate-pulse" />
              <div className="h-2 w-2 bg-accent-blue rounded-full animate-pulse delay-150" />
              <div className="h-2 w-2 bg-accent-blue rounded-full animate-pulse delay-300" />
            </div>
            <span className="text-sm text-text-tertiary">
              {typingUsers.length === 1 
                ? `${typingUsers[0]} is typing...`
                : `${typingUsers.length} people are typing...`}
            </span>
          </div>
        )}

        {/* Scheduled Messages Preview */}
        {scheduledMessages.length > 0 && (
          <div className="mt-4 p-3 bg-accent-blue/5 rounded-xl border border-accent-blue/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-accent-blue" />
                <span className="text-sm font-medium text-accent-blue">
                  {scheduledMessages.length} scheduled message{scheduledMessages.length > 1 ? 's' : ''}
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowScheduler(true)}
              >
                View
              </Button>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="border-t border-white/10 p-4">
        {/* Mood Status */}
        {showMood && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-4"
          >
            <MoodSelector onSelect={() => setShowMood(false)} />
          </motion.div>
        )}

        <div className="flex items-end gap-2">
          {/* Attachments Button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowAttachments(!showAttachments)}
            className="rounded-full"
          >
            <Paperclip className="h-5 w-5" />
          </Button>

          {/* Message Input */}
          <div className="flex-1 relative">
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Message..."
              className="pr-12 resize-none"
              multiline
              rows={1}
              maxRows={4}
            />
            <div className="absolute right-3 bottom-3 flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowMood(!showMood)}
                className="h-8 w-8 rounded-full"
              >
                <Smile className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowScheduler(true)}
              className="rounded-full"
              title="Schedule message"
            >
              <Clock className="h-5 w-5" />
            </Button>
            
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full"
              title="Voice message"
            >
              <Mic className="h-5 w-5" />
            </Button>

            <Button
              onClick={handleSend}
              disabled={!message.trim()}
              className={cn(
                "rounded-full px-6",
                !message.trim() && "opacity-50"
              )}
            >
              <Send className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center justify-between mt-3">
          <div className="flex items-center gap-3">
            <button
              className="text-xs text-text-tertiary hover:text-text-primary transition-colors"
              onClick={() => setShowScheduler(true)}
            >
              <Clock className="h-3 w-3 inline mr-1" />
              Schedule
            </button>
            <button className="text-xs text-text-tertiary hover:text-text-primary transition-colors">
              <Lock className="h-3 w-3 inline mr-1" />
              Encrypt
            </button>
            <button className="text-xs text-text-tertiary hover:text-text-primary transition-colors">
              <Zap className="h-3 w-3 inline mr-1" />
              Priority
            </button>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-xs text-text-tertiary">
              End-to-end encrypted
            </span>
            <Shield className="h-3 w-3 text-accent-green" />
          </div>
        </div>
      </div>

      {/* Modals */}
      <ScheduledMessageModal
        isOpen={showScheduler}
        onClose={() => setShowScheduler(false)}
        onSchedule={handleScheduleMessage}
        defaultMessage={message}
      />
    </div>
  );
};