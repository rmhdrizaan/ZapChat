import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Clock, Calendar, Zap, Shield, Check } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

interface ScheduledMessageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSchedule: (date: Date, message: string) => void;
  defaultMessage?: string;
}

export const ScheduledMessageModal: React.FC<ScheduledMessageModalProps> = ({
  isOpen,
  onClose,
  onSchedule,
  defaultMessage = '',
}) => {
  const [message, setMessage] = useState(defaultMessage);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [selectedQuickTime, setSelectedQuickTime] = useState<string | null>(null);

  const quickTimes = [
    { label: 'In 30 minutes', minutes: 30 },
    { label: 'In 1 hour', minutes: 60 },
    { label: 'In 3 hours', minutes: 180 },
    { label: 'Tomorrow 9 AM', days: 1, hour: 9, minute: 0 },
    { label: 'Next Monday', weekday: 1 }, // Monday
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    let scheduledDate: Date;
    
    if (selectedQuickTime) {
      const quickTime = quickTimes.find(t => t.label === selectedQuickTime);
      if (quickTime) {
        scheduledDate = new Date();
        if (quickTime.minutes) {
          scheduledDate.setMinutes(scheduledDate.getMinutes() + quickTime.minutes);
        } else if (quickTime.days) {
          scheduledDate.setDate(scheduledDate.getDate() + quickTime.days);
          if (quickTime.hour !== undefined) {
            scheduledDate.setHours(quickTime.hour, quickTime.minute || 0, 0, 0);
          }
        } else if (quickTime.weekday) {
          const daysUntil = (quickTime.weekday - scheduledDate.getDay() + 7) % 7;
          scheduledDate.setDate(scheduledDate.getDate() + (daysUntil || 7));
        }
      } else {
        scheduledDate = new Date();
      }
    } else {
      scheduledDate = new Date(`${date} ${time}`);
    }

    if (scheduledDate > new Date()) {
      onSchedule(scheduledDate, message);
      onClose();
    }
  };

  const handleQuickTimeSelect = (label: string) => {
    setSelectedQuickTime(label);
    setDate('');
    setTime('');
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
          <div className="glass-elevated rounded-2xl p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-accent-blue/10 rounded-lg">
                  <Clock className="h-5 w-5 text-accent-blue" />
                </div>
                <div>
                  <h3 className="font-semibold">Schedule Message</h3>
                  <p className="text-sm text-text-tertiary">
                    Send later, even when offline
                  </p>
                </div>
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

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Message Input */}
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">
                  Message
                </label>
                <Input
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Type your message..."
                  multiline
                  rows={3}
                  required
                />
              </div>

              {/* Quick Times */}
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">
                  Quick Schedule
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {quickTimes.map((quickTime) => (
                    <button
                      key={quickTime.label}
                      type="button"
                      onClick={() => handleQuickTimeSelect(quickTime.label)}
                      className={cn(
                        'p-3 rounded-lg border transition-all text-left',
                        selectedQuickTime === quickTime.label
                          ? 'border-accent-blue bg-accent-blue/10 text-accent-blue'
                          : 'border-white/10 hover:border-accent-blue/30 hover:bg-accent-blue/5'
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">
                          {quickTime.label}
                        </span>
                        {selectedQuickTime === quickTime.label && (
                          <Check className="h-4 w-4" />
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Date/Time */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <div className="h-px flex-1 bg-white/10" />
                  <span className="text-xs text-text-tertiary px-2">OR</span>
                  <div className="h-px flex-1 bg-white/10" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">
                      Date
                    </label>
                    <div className="relative">
                      <Input
                        type="date"
                        value={date}
                        onChange={(e) => {
                          setDate(e.target.value);
                          setSelectedQuickTime(null);
                        }}
                        min={format(new Date(), 'yyyy-MM-dd')}
                        className="pl-10"
                      />
                      <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-text-tertiary" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">
                      Time
                    </label>
                    <div className="relative">
                      <Input
                        type="time"
                        value={time}
                        onChange={(e) => {
                          setTime(e.target.value);
                          setSelectedQuickTime(null);
                        }}
                        className="pl-10"
                      />
                      <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-text-tertiary" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Features */}
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-background-secondary/50 rounded-lg">
                  <Zap className="h-4 w-4 text-accent-yellow" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">Guaranteed Delivery</p>
                    <p className="text-xs text-text-tertiary">
                      Message will be sent even if you're offline
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-background-secondary/50 rounded-lg">
                  <Shield className="h-4 w-4 text-accent-green" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">End-to-End Encrypted</p>
                    <p className="text-xs text-text-tertiary">
                      Stored encrypted until delivery time
                    </p>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <Button type="submit" fullWidth className="mt-2">
                Schedule Message
              </Button>
            </form>

            {/* Footer */}
            <p className="text-xs text-text-tertiary text-center mt-6">
              Scheduled messages are encrypted and stored securely until delivery.
              You can cancel anytime before the scheduled time.
            </p>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};