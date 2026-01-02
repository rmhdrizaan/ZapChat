import mongoose from 'mongoose';
import { getMongoConnection } from '../config/database';

const scheduledMessageSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  chatId: { type: String, required: true, index: true },
  senderId: { type: String, required: true, index: true },
  encryptedPayload: { type: String, required: true },
  executeAt: { type: Date, required: true, index: true },
  status: { 
    type: String, 
    enum: ['pending', 'executed', 'cancelled', 'failed'],
    default: 'pending'
  },
  retryCount: { type: Number, default: 0 },
  maxRetries: { type: Number, default: 3 },
  error: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
}, {
  timestamps: true,
});

// Index for scheduler queries
scheduledMessageSchema.index({ 
  status: 1, 
  executeAt: 1 
});
scheduledMessageSchema.index({ 
  executeAt: 1 
}, { 
  expireAfterSeconds: 604800 // 7 days after execution
});

export const ScheduledMessage = mongoose.model('ScheduledMessage', scheduledMessageSchema);