import mongoose from 'mongoose';
import { getMongoConnection } from '../config/database';

const chatSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  type: { 
    type: String, 
    required: true, 
    enum: ['direct', 'group', 'channel', 'room'] 
  },
  participants: [{ type: String, required: true }], // User IDs
  name: String,
  avatarColor: { type: String, required: true },
  encryptionKey: String, // Encrypted chat key
  lastMessage: {
    id: String,
    content: String,
    senderId: String,
    timestamp: Date,
    type: String,
  },
  unreadCount: { type: Map, of: Number, default: {} }, // userId -> count
  expiresAt: Date,
  isEncrypted: { type: Boolean, default: true },
  metadata: mongoose.Schema.Types.Mixed,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
}, {
  timestamps: true,
});

// Compound index for fast participant queries
chatSchema.index({ participants: 1, updatedAt: -1 });
chatSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const Chat = mongoose.model('Chat', chatSchema);