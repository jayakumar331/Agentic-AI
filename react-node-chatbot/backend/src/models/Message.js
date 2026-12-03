import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Conversation',
      required: true,
    },
    role: {
      type: String,
      enum: ['user', 'assistant'],
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    hasImage: {
      type: Boolean,
      default: false,
    },
    model: {
      type: String,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Message', messageSchema);
