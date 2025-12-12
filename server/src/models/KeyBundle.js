import mongoose from 'mongoose';

const keyBundleSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true, required: true },
  identityKeyPub: { type: String, required: true },   // base64
  signedPreKeyPub: { type: String, required: true },  // base64
  oneTimePreKeysPub: [{ type: String }]               // base64 list
}, { timestamps: true });

export const KeyBundle = mongoose.model('KeyBundle', keyBundleSchema);
