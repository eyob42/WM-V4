import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  email:              { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash:       { type: String, required: true },
  name:               { type: String, default: 'Student', trim: true },
  currentStanzaIndex: { type: Number, default: 0, min: 0, max: 64 },
  preferredLang:      { type: String, enum: ['amharic', 'english', 'both'], default: 'amharic' },
  xp:                 { type: Number, default: 0 },
  streak:             { type: Number, default: 0 },
  lastActiveDate:     { type: Date, default: null },
}, { timestamps: true });

export default mongoose.models.User || mongoose.model('User', UserSchema);
