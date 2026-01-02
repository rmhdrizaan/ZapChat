export const APP_NAME = 'Zapchat';
export const APP_DESCRIPTION = 'A calm, private, real-time chat system where identity is flexible, not forced.';

// Apple-inspired colors (muted, neutral palette)
export const COLORS = {
  // Background colors
  background: {
    primary: '#f5f5f7', // Off-white
    secondary: '#e8e8ed', // Light gray
    tertiary: '#d1d1d6', // Medium gray
    elevated: '#ffffff', // Pure white for cards
  },
  
  // Text colors
  text: {
    primary: '#1d1d1f', // Near-black
    secondary: '#6e6e73', // Dark gray
    tertiary: '#86868b', // Medium gray
    quaternary: '#a1a1a6', // Light gray
    placeholder: '#c7c7cc', // Very light gray
  },
  
  // Accent colors (muted)
  accent: {
    blue: '#007aff', // Apple blue (muted)
    green: '#34c759', // Apple green (muted)
    indigo: '#5856d6', // Apple indigo
    orange: '#ff9500', // Apple orange
    pink: '#ff2d55', // Apple pink (muted)
    purple: '#af52de', // Apple purple
    red: '#ff3b30', // Apple red (muted)
    teal: '#5ac8fa', // Apple teal
    yellow: '#ffcc00', // Apple yellow
  },
  
  // Status colors
  status: {
    online: '#34c759',
    offline: '#8e8e93',
    away: '#ff9500',
    ghost: '#a1a1a6',
  },
  
  // Mood colors
  mood: {
    happy: '#ffcc00',
    sad: '#5ac8fa',
    calm: '#34c759',
    focused: '#007aff',
    creative: '#af52de',
    energetic: '#ff2d55',
    tired: '#ff9500',
    relaxed: '#5856d6',
  },
};

// Privacy levels
export const PRIVACY_LEVELS = {
  PUBLIC: 'public',
  FRIENDS: 'friends',
  PRIVATE: 'private',
} as const;

// Identity types
export const IDENTITY_TYPES = {
  USERNAME: 'username',
  EMAIL: 'email',
  GOOGLE: 'google',
  GITHUB: 'github',
  ANONYMOUS: 'anonymous',
  QR: 'qr',
  WALLET: 'wallet',
} as const;

// Message types
export const MESSAGE_TYPES = {
  TEXT: 'text',
  IMAGE: 'image',
  VIDEO: 'video',
  VOICE: 'voice',
  FILE: 'file',
  SYSTEM: 'system',
} as const;

// Chat expiration times (in milliseconds)
export const CHAT_EXPIRATIONS = {
  '10m': 10 * 60 * 1000,
  '1h': 60 * 60 * 1000,
  '24h': 24 * 60 * 60 * 1000,
  '7d': 7 * 24 * 60 * 60 * 1000,
  '30d': 30 * 24 * 60 * 60 * 1000,
  NEVER: null,
} as const;

// Default moods
export const DEFAULT_MOODS = [
  { emoji: '😊', color: COLORS.mood.happy, label: 'Happy', affectsNotifications: false },
  { emoji: '😌', color: COLORS.mood.calm, label: 'Calm', affectsNotifications: true },
  { emoji: '🎯', color: COLORS.mood.focused, label: 'Focused', affectsNotifications: true },
  { emoji: '💡', color: COLORS.mood.creative, label: 'Creative', affectsNotifications: false },
  { emoji: '⚡', color: COLORS.mood.energetic, label: 'Energetic', affectsNotifications: false },
  { emoji: '😴', color: COLORS.mood.tired, label: 'Tired', affectsNotifications: true },
  { emoji: '🌿', color: COLORS.mood.relaxed, label: 'Relaxed', affectsNotifications: true },
  { emoji: '🌧️', color: COLORS.mood.sad, label: 'Sad', affectsNotifications: true },
];

// Socket events
export const SOCKET_EVENTS = {
  // Connection
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  
  // User events
  USER_CONNECTED: 'user:connected',
  USER_DISCONNECTED: 'user:disconnected',
  USER_STATUS_CHANGED: 'user:status:changed',
  USER_MOOD_CHANGED: 'user:mood:changed',
  
  // Chat events
  CHAT_CREATED: 'chat:created',
  CHAT_UPDATED: 'chat:updated',
  CHAT_DELETED: 'chat:deleted',
  
  // Message events
  MESSAGE_NEW: 'message:new',
  MESSAGE_UPDATED: 'message:updated',
  MESSAGE_DELETED: 'message:deleted',
  MESSAGE_REACTION: 'message:reaction',
  MESSAGE_SCHEDULED: 'message:scheduled',
  MESSAGE_EXECUTED: 'message:executed',
  TYPING_START: 'typing:start',
  TYPING_STOP: 'typing:stop',
  
  // Call events
  CALL_INCOMING: 'call:incoming',
  CALL_ACCEPTED: 'call:accepted',
  CALL_REJECTED: 'call:rejected',
  CALL_ENDED: 'call:ended',
  
  // Room events
  ROOM_CREATED: 'room:created',
  ROOM_UPDATED: 'room:updated',
  ROOM_JOINED: 'room:joined',
  ROOM_LEFT: 'room:left',
  
  // Notification events
  NOTIFICATION_NEW: 'notification:new',
  
  // Presence
  PRESENCE_UPDATE: 'presence:update',
};

// API routes
export const API_ROUTES = {
  AUTH: {
    LOGIN: '/api/auth/login',
    REGISTER: '/api/auth/register',
    LOGOUT: '/api/auth/logout',
    REFRESH: '/api/auth/refresh',
    OAUTH: '/api/auth/oauth/:provider',
    QR_GENERATE: '/api/auth/qr/generate',
    QR_VALIDATE: '/api/auth/qr/validate',
    GUEST: '/api/auth/guest',
    VERIFY: '/api/auth/verify',
  },
  
  USERS: {
    BASE: '/api/users',
    ME: '/api/users/me',
    SEARCH: '/api/users/search',
    UPDATE: '/api/users/:id',
    MOOD: '/api/users/:id/mood',
    STATUS: '/api/users/:id/status',
  },
  
  CHATS: {
    BASE: '/api/chats',
    DIRECT: '/api/chats/direct/:userId',
    MESSAGES: '/api/chats/:chatId/messages',
    MESSAGE: '/api/chats/:chatId/messages/:messageId',
    REACTION: '/api/chats/:chatId/messages/:messageId/reaction',
    SCHEDULE: '/api/chats/:chatId/schedule',
    SCHEDULED: '/api/chats/:chatId/scheduled',
  },
  
  ROOMS: {
    BASE: '/api/rooms',
    JOIN: '/api/rooms/:roomId/join',
    LEAVE: '/api/rooms/:roomId/leave',
    ACTIVE: '/api/rooms/active',
  },
  
  MEMORIES: {
    BASE: '/api/memories',
    PIN: '/api/memories/:id/pin',
  },
  
  FILES: {
    UPLOAD: '/api/files/upload',
    DOWNLOAD: '/api/files/:id',
  },
};

// Validation constants
export const VALIDATION = {
  USERNAME: {
    MIN: 3,
    MAX: 30,
    REGEX: /^[a-zA-Z0-9_]+$/,
  },
  DISPLAY_NAME: {
    MIN: 1,
    MAX: 50,
  },
  PASSWORD: {
    MIN: 8,
    MAX: 100,
  },
  CHAT_NAME: {
    MIN: 1,
    MAX: 100,
  },
  MESSAGE: {
    MAX: 5000,
  },
  BIO: {
    MAX: 200,
  },
};

// Time constants
export const TIME = {
  TYPING_INDICATOR_TIMEOUT: 3000, // 3 seconds
  PRESENCE_TIMEOUT: 30000, // 30 seconds
  RECONNECT_DELAY: 1000, // 1 second
  MAX_RECONNECT_ATTEMPTS: 5,
  SCHEDULED_MESSAGE_CHECK_INTERVAL: 1000, // 1 second
  MEMORY_AUTO_SAVE_DELAY: 2000, // 2 seconds
};