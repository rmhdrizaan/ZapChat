-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    public_chat_id VARCHAR(50) UNIQUE NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    username VARCHAR(50) UNIQUE,
    email VARCHAR(255) UNIQUE,
    identity_type VARCHAR(20) NOT NULL CHECK (
        identity_type IN ('username', 'email', 'google', 'github', 'anonymous', 'qr', 'wallet')
    ),
    avatar_color CHAR(7) NOT NULL DEFAULT '#007AFF',
    encryption_public_key TEXT NOT NULL,
    encryption_private_key_encrypted TEXT NOT NULL,
    privacy_level VARCHAR(20) NOT NULL DEFAULT 'friends' CHECK (
        privacy_level IN ('public', 'friends', 'private')
    ),
    status VARCHAR(20) NOT NULL DEFAULT 'offline' CHECK (
        status IN ('online', 'offline', 'away', 'ghost')
    ),
    mood_emoji VARCHAR(10),
    mood_color CHAR(7),
    mood_label VARCHAR(50),
    last_seen_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for users
CREATE INDEX idx_users_public_chat_id ON users(public_chat_id);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_status ON users(status);

-- Chat participants (many-to-many)
CREATE TABLE chat_participants (
    chat_id VARCHAR(50) NOT NULL,
    user_id UUID NOT NULL,
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_read_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (chat_id, user_id)
);

-- Indexes for chat participants
CREATE INDEX idx_chat_participants_user_id ON chat_participants(user_id);
CREATE INDEX idx_chat_participants_chat_id ON chat_participants(chat_id);

-- Scheduled messages (PostgreSQL version)
CREATE TABLE scheduled_messages_pg (
    id VARCHAR(50) PRIMARY KEY,
    chat_id VARCHAR(50) NOT NULL,
    sender_id UUID NOT NULL,
    encrypted_payload TEXT NOT NULL,
    execute_at TIMESTAMP NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (
        status IN ('pending', 'executed', 'cancelled', 'failed')
    ),
    retry_count INTEGER DEFAULT 0,
    max_retries INTEGER DEFAULT 3,
    error TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for scheduled messages
CREATE INDEX idx_scheduled_messages_status ON scheduled_messages_pg(status, execute_at);
CREATE INDEX idx_scheduled_messages_execute_at ON scheduled_messages_pg(execute_at);
CREATE INDEX idx_scheduled_messages_chat_id ON scheduled_messages_pg(chat_id);

-- Skill rooms
CREATE TABLE skill_rooms (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    topic VARCHAR(100) NOT NULL,
    host_id UUID NOT NULL,
    max_participants INTEGER NOT NULL DEFAULT 50,
    current_participants UUID[] DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    starts_at TIMESTAMP NOT NULL,
    ends_at TIMESTAMP NOT NULL,
    rules TEXT[] DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for skill rooms
CREATE INDEX idx_skill_rooms_topic ON skill_rooms(topic);
CREATE INDEX idx_skill_rooms_active ON skill_rooms(is_active, starts_at);
CREATE INDEX idx_skill_rooms_host ON skill_rooms(host_id);

-- Memory vault
CREATE TABLE memories (
    id VARCHAR(50) PRIMARY KEY,
    user_id UUID NOT NULL,
    content_encrypted TEXT NOT NULL,
    tags VARCHAR(50)[] DEFAULT '{}',
    related_chat_id VARCHAR(50),
    related_message_id VARCHAR(50),
    is_pinned BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Indexes for memories
CREATE INDEX idx_memories_user_id ON memories(user_id);
CREATE INDEX idx_memories_tags ON memories USING gin(tags);
CREATE INDEX idx_memories_pinned ON memories(is_pinned, created_at);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_users_updated_at 
    BEFORE UPDATE ON users 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_scheduled_messages_updated_at 
    BEFORE UPDATE ON scheduled_messages_pg 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_memories_updated_at 
    BEFORE UPDATE ON memories 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();