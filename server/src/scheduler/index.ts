import Queue from 'bull';
import { ScheduledMessage } from '../models/ScheduledMessage';
import { Message } from '../models/Message';
import { getRedisClient } from '../config/redis';
import { io } from '../socket';

const redisUrl = process.env.SCHEDULER_REDIS_URL || 'redis://localhost:6379/1';

export const messageQueue = new Queue('scheduled-messages', redisUrl);

export const setupScheduler = () => {
  console.log('⏰ Setting up message scheduler...');

  // Process scheduled messages
  messageQueue.process(async (job) => {
    const { messageId } = job.data;
    
    try {
      const scheduledMessage = await ScheduledMessage.findById(messageId);
      
      if (!scheduledMessage || scheduledMessage.status !== 'pending') {
        return { success: false, reason: 'Message not found or not pending' };
      }

      // Check if it's time to execute
      if (new Date() < scheduledMessage.executeAt) {
        // Reschedule if it's not time yet
        throw new Error('Not yet time to execute');
      }

      // Create the actual message
      const message = new Message({
        id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        chatId: scheduledMessage.chatId,
        senderId: scheduledMessage.senderId,
        type: 'text', // Default, can be extracted from encrypted payload
        encryptedPayload: scheduledMessage.encryptedPayload,
        status: 'sent',
        executedAt: new Date(),
        createdAt: new Date(),
      });

      await message.save();

      // Update scheduled message status
      scheduledMessage.status = 'executed';
      scheduledMessage.updatedAt = new Date();
      await scheduledMessage.save();

      // Notify via Socket.IO
      io?.to(`chat:${scheduledMessage.chatId}`).emit('message:executed', {
        chatId: scheduledMessage.chatId,
        messageId: message.id,
        scheduledMessageId: scheduledMessage.id,
        timestamp: new Date(),
      });

      return { success: true, messageId: message.id };
    } catch (error) {
      console.error('Error executing scheduled message:', error);
      
      // Update retry count
      await ScheduledMessage.findByIdAndUpdate(messageId, {
        $inc: { retryCount: 1 },
        error: error.message,
      });

      if (error.message === 'Not yet time to execute') {
        throw error; // Let Bull retry
      }

      return { success: false, error: error.message };
    }
  });

  // Add jobs for pending scheduled messages on startup
  (async () => {
    const pendingMessages = await ScheduledMessage.find({
      status: 'pending',
      executeAt: { $gt: new Date() },
    });

    for (const msg of pendingMessages) {
      const delay = msg.executeAt.getTime() - Date.now();
      if (delay > 0) {
        await messageQueue.add(
          { messageId: msg.id },
          { delay, jobId: msg.id }
        );
      }
    }
  })();

  // Event listeners
  messageQueue.on('completed', (job, result) => {
    console.log(`✅ Scheduled message executed: ${job.id}`);
  });

  messageQueue.on('failed', (job, error) => {
    console.error(`❌ Scheduled message failed: ${job?.id}`, error);
  });

  messageQueue.on('error', (error) => {
    console.error('Queue error:', error);
  });
};

export const scheduleMessage = async (
  chatId: string,
  senderId: string,
  encryptedPayload: string,
  executeAt: Date
) => {
  const scheduledMessage = new ScheduledMessage({
    id: `sch_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    chatId,
    senderId,
    encryptedPayload,
    executeAt,
    status: 'pending',
  });

  await scheduledMessage.save();

  // Schedule in Bull queue
  const delay = executeAt.getTime() - Date.now();
  if (delay > 0) {
    await messageQueue.add(
      { messageId: scheduledMessage.id },
      { delay, jobId: scheduledMessage.id }
    );
  } else {
    // Execute immediately if time has passed
    await messageQueue.add({ messageId: scheduledMessage.id });
  }

  return scheduledMessage;
};