import mongoose from 'mongoose';

const ReviewCardSchema = new mongoose.Schema({
  userId:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  stanzaId:       { type: String, required: true },
  phase:          { type: String, enum: ['learning', 'practice', 'mastery'], default: 'practice' },
  interval:       { type: Number, default: 1 },
  repetitions:    { type: Number, default: 0 },
  easeFactor:     { type: Number, default: 2.5 },
  nextReviewDate: { type: Date, default: () => new Date() },
  lastScore:      { type: String, enum: ['perfect', 'minor', 'failed', 'none'], default: 'none' },
  failCount:      { type: Number, default: 0 },
  weakPhrases:    { type: [String], default: [] },
}, { timestamps: true });

ReviewCardSchema.index({ userId: 1, stanzaId: 1 }, { unique: true });
ReviewCardSchema.index({ userId: 1, nextReviewDate: 1, phase: 1 });

export default mongoose.models.ReviewCard || mongoose.model('ReviewCard', ReviewCardSchema);
