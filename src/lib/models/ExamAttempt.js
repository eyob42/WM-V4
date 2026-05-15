import mongoose from 'mongoose';

const ExamAttemptSchema = new mongoose.Schema({
  userId:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  stanzaId:     { type: String, required: true },
  passed:       { type: Boolean, required: true },
  score:        { type: Number, required: true },
  userInput:    { type: String },
  wrongPhrases: { type: Array, default: [] },
}, { timestamps: true });

ExamAttemptSchema.index({ userId: 1, stanzaId: 1, createdAt: -1 });

export default mongoose.models.ExamAttempt || mongoose.model('ExamAttempt', ExamAttemptSchema);
