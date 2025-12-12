import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  conversationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', required: true, index: true },
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  cipherText: { type: String, required: true }, // base64 encrypted payload
  nonce: { type: String, required: true },      // base64 nonce
  mediaUrl: String,                             // encrypted media URL if present
  status: { type: String, enum: ['queued', 'sent', 'delivered', 'seen'], default: 'queued' }
}, { timestamps: true });

export const Message = mongoose.model('Message', messageSchema);
