import mongoose from 'mongoose';

export const connectDb = async () => {
  // Connect with mongoose; keep native promises.
  mongoose.set('strictQuery', true);
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/securechat');
  console.log('MongoDB connected');
};
