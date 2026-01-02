// Core User Types
export interface BaseUser {
    id: string;
    publicChatId: string; // @username_random
    displayName: string;
    avatarColor: string;
    createdAt: Date;
    updatedAt: Date;
  }
  
  export interface User extends BaseUser {
    identityType: 'username' | 'email' | 'google' | 'github' | 'anonymous' | 'qr' | 'wallet';
    privacyLevel: 'public' | 'friends' | 'private';
    status: 'online' | 'offline' | 'away' | 'ghost';
    mood?: Mood;
    encryptionPublicKey: string;
  }
  
  export interface Mood {
    emoji: string;
    color: string;
    label: string;
    affectsNotifications: boolean;
  }
  
  // Chat Types
  export interface Chat {
    id: string;
    type: 'direct' | 'group' | 'channel' | 'room';
    participants: string[]; // User IDs
    name?: string;
    avatarColor: string;
    lastMessage?: Message;
    unreadCount: number;
    expiresAt?: Date;
    isEncrypted: boolean;
    createdAt: Date;
    updatedAt: Date;
  }
  
  export interface Message {
    id: string;
    chatId: string;
    senderId: string;
    type: 'text' | 'image' | 'video' | 'voice' | 'file' | 'system';
    content: string; // Encrypted on client
    encryptedPayload: string;
    metadata?: Record<string, any>;
    reactions: Reaction[];
    status: 'sent' | 'delivered' | 'read' | 'failed';
    scheduledFor?: Date;
    executedAt?: Date;
    isEdited: boolean;
    isDeleted: boolean;
    expiresAt?: Date;
    createdAt: Date;
    updatedAt: Date;
  }
  
  export interface Reaction {
    userId: string;
    emoji: string;
    timestamp: Date;
  }
  
  // Scheduled Message System
  export interface ScheduledMessage {
    id: string;
    chatId: string;
    senderId: string;
    encryptedPayload: string;
    executeAt: Date;
    status: 'pending' | 'executed' | 'cancelled' | 'failed';
    retryCount: number;
    maxRetries: number;
    createdAt: Date;
  }
  
  // Memory Vault
  export interface Memory {
    id: string;
    userId: string;
    content: string; // Client-side encrypted
    tags: string[];
    relatedChatId?: string;
    relatedMessageId?: string;
    isPinned: boolean;
    createdAt: Date;
    updatedAt: Date;
  }
  
  // Skill Rooms
  export interface SkillRoom {
    id: string;
    name: string;
    description: string;
    topic: string;
    hostId: string;
    maxParticipants: number;
    currentParticipants: string[];
    isActive: boolean;
    startsAt: Date;
    endsAt: Date;
    rules: string[];
    createdAt: Date;
  }
  
  // Events
  export type SocketEvent = 
    | 'user:connected'
    | 'user:disconnected'
    | 'user:status:changed'
    | 'user:mood:changed'
    | 'chat:created'
    | 'chat:updated'
    | 'chat:deleted'
    | 'message:new'
    | 'message:updated'
    | 'message:deleted'
    | 'message:reaction'
    | 'message:scheduled'
    | 'message:executed'
    | 'typing:start'
    | 'typing:stop'
    | 'call:incoming'
    | 'call:accepted'
    | 'call:rejected'
    | 'call:ended'
    | 'room:created'
    | 'room:updated'
    | 'room:joined'
    | 'room:left'
    | 'notification:new'
    | 'presence:update';
  
  export interface SocketData {
    userId: string;
    event: SocketEvent;
    data: any;
    timestamp: Date;
  }
  
  // API Responses
  export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
  }
  
  export interface PaginatedResponse<T> {
    items: T[];
    total: number;
    page: number;
    limit: number;
    hasMore: boolean;
  }