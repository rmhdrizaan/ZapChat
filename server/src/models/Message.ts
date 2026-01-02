import mongoose from 'mongoose';
import { getMongoConnection } from '../config/database';

const reactionSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  emoji: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
});

const messageSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  chatId: { type: String, required: true, index: true },
  senderId: { type: String, required: true, index: true },
  type: { 
    type: String, 
    required: true, 
    enum: ['text', 'image', 'video', 'voice', 'file', 'system'] 
  },
  content: { type: String }, // Plain text for system messages
  encryptedPayload: { type: String, required: true }, // Encrypted message data
  metadata: mongoose.Schema.Types.Mixed,
  reactions: [reactionSchema],
  status: { 
    type: String, 
    enum: ['sent', 'delivered', 'read', 'failed'],
    default: 'sent'
  },
  scheduledFor: Date,
  executedAt: Date,
  isEdited: { type: Boolean, default: false },
  isDeleted: { type: Boolean, default: false },
  expiresAt: Date,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
}, {
  timestamps: true,
});

// Indexes for performance
messageSchema.index({ chatId: 1, createdAt: -1 });
messageSchema.index({ scheduledFor: 1, status: 1 });
messageSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
messageSchema.index({ senderId: 1, createdAt: -1 });

// TTL index for expired messages
messageSchema.index({ expiresAt: 1 }, { 
  expireAfterSeconds: 0,
  partialFilterExpression: { expiresAt: { $exists: true, $ne: null } }
});

export const Message = mongoose.model('Message', messageSchema);