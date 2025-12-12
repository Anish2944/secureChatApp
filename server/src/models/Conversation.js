import mongoose from 'mongoose';

const conversationSchema = new mongoose.Schema({
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true }],
  isGroup: { type: Boolean, default: false },
  title: String,
  lastMessageRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Message' },
  lastReads: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    lastMessageId: { type: mongoose.Schema.Types.ObjectId, ref: 'Message' },
    lastSeenAt: { type: Date }
  }]
}, { timestamps: true });

export const Conversation = mongoose.model('Conversation', conversationSchema);
