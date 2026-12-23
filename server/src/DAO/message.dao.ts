import { MessageModel, type MessageRating, type TokenUsage } from '../models/message.model.js';

/** Provides persistence for a chat's messages. */
export class MessageDAO {
  /** Creates a user or assistant message. */
  async create(input: {
    chatId: string;
    userId: string;
    role: 'user' | 'assistant';
    content: string;
    toolsUsed?: string[];
    usage?: TokenUsage;
  }) {
    return MessageModel.create(input);
  }

  /** Lists all messages in chronological order. */
  async listByChat(chatId: string) {
    return MessageModel.find({ chatId }).sort({ createdAt: 1 }).exec();
  }

  /** Loads the newest history window and returns it in chronological order. */
  async findRecentForChat(chatId: string, limit: number) {
    const messages = await MessageModel.find({ chatId }).sort({ createdAt: -1 }).limit(limit).exec();
    return messages.reverse();
  }

  /** Retrieves the earliest user message in a chat. */
  async findFirstUserMessage(chatId: string) {
    return MessageModel.findOne({ chatId, role: 'user' }).sort({ createdAt: 1, _id: 1 }).exec();
  }

  /**
   * Saves the rating on an assistant message in this chat and returns it, or null when no such message exists.
   * Each call replaces the old feedback, so a missing reason removes the saved one.
   */
  async updateRating(chatId: string, messageId: string, rating: MessageRating, reason?: string) {
    const update = rating && reason
      ? { $set: { rating, ratingReason: reason } }
      : { $set: { rating }, $unset: { ratingReason: 1 } };
    return MessageModel.findOneAndUpdate({ _id: messageId, chatId, role: 'assistant' }, update, {
      new: true,
      runValidators: true,
    }).exec();
  }
}

/** Shared message persistence adapter. */
export const messageDAO = new MessageDAO();
