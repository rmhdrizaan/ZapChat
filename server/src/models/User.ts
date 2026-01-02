import { Pool } from 'pg';
import { getPgPool } from '../config/database';

export interface UserRecord {
  id: string;
  public_chat_id: string;
  display_name: string;
  username?: string;
  email?: string;
  identity_type: 'username' | 'email' | 'google' | 'github' | 'anonymous' | 'qr' | 'wallet';
  avatar_color: string;
  encryption_public_key: string;
  encryption_private_key_encrypted: string;
  privacy_level: 'public' | 'friends' | 'private';
  status: 'online' | 'offline' | 'away' | 'ghost';
  mood_emoji?: string;
  mood_color?: string;
  mood_label?: string;
  last_seen_at: Date;
  created_at: Date;
  updated_at: Date;
}

export class UserModel {
  private pool: Pool;

  constructor() {
    this.pool = getPgPool();
  }

  async create(user: Omit<UserRecord, 'id' | 'created_at' | 'updated_at' | 'last_seen_at'>): Promise<UserRecord> {
    const query = `
      INSERT INTO users (
        public_chat_id, display_name, username, email, identity_type,
        avatar_color, encryption_public_key, encryption_private_key_encrypted,
        privacy_level, status, mood_emoji, mood_color, mood_label
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING *
    `;
    
    const values = [
      user.public_chat_id,
      user.display_name,
      user.username,
      user.email,
      user.identity_type,
      user.avatar_color,
      user.encryption_public_key,
      user.encryption_private_key_encrypted,
      user.privacy_level,
      user.status || 'offline',
      user.mood_emoji,
      user.mood_color,
      user.mood_label,
    ];

    const result = await this.pool.query(query, values);
    return result.rows[0];
  }

  async findById(id: string): Promise<UserRecord | null> {
    const query = 'SELECT * FROM users WHERE id = $1';
    const result = await this.pool.query(query, [id]);
    return result.rows[0] || null;
  }

  async findByPublicChatId(publicChatId: string): Promise<UserRecord | null> {
    const query = 'SELECT * FROM users WHERE public_chat_id = $1';
    const result = await this.pool.query(query, [publicChatId]);
    return result.rows[0] || null;
  }

  async findByUsername(username: string): Promise<UserRecord | null> {
    const query = 'SELECT * FROM users WHERE username = $1';
    const result = await this.pool.query(query, [username]);
    return result.rows[0] || null;
  }

  async findByEmail(email: string): Promise<UserRecord | null> {
    const query = 'SELECT * FROM users WHERE email = $1';
    const result = await this.pool.query(query, [email]);
    return result.rows[0] || null;
  }

  async update(id: string, updates: Partial<UserRecord>): Promise<UserRecord | null> {
    const fields = Object.keys(updates);
    if (fields.length === 0) return null;

    const setClause = fields.map((field, index) => `${field} = $${index + 2}`).join(', ');
    const values = [id, ...fields.map(field => updates[field as keyof UserRecord])];

    const query = `UPDATE users SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *`;
    const result = await this.pool.query(query, values);
    return result.rows[0] || null;
  }

  async updateStatus(id: string, status: UserRecord['status']): Promise<void> {
    await this.pool.query(
      'UPDATE users SET status = $1, last_seen_at = CURRENT_TIMESTAMP WHERE id = $2',
      [status, id]
    );
  }

  async updateMood(id: string, mood: { emoji?: string; color?: string; label?: string }): Promise<void> {
    await this.pool.query(
      'UPDATE users SET mood_emoji = $1, mood_color = $2, mood_label = $3 WHERE id = $4',
      [mood.emoji, mood.color, mood.label, id]
    );
  }

  async search(query: string, limit = 10): Promise<UserRecord[]> {
    const sqlQuery = `
      SELECT * FROM users 
      WHERE (
        display_name ILIKE $1 OR 
        username ILIKE $1 OR 
        public_chat_id ILIKE $1
      ) AND identity_type != 'anonymous'
      LIMIT $2
    `;
    
    const result = await this.pool.query(sqlQuery, [`%${query}%`, limit]);
    return result.rows;
  }

  async delete(id: string): Promise<void> {
    await this.pool.query('DELETE FROM users WHERE id = $1', [id]);
  }
}