import { Schema, model, Types } from "mongoose";
import { LIMITS } from "../validation/rules.js";

const postSchema = new Schema(
  {
    threadId: { type: Types.ObjectId, ref: "Thread", required: true, index: true },
    author: {
      type: String,
      trim: true,
      required: [true, "Name is required"],
      maxlength: [LIMITS.author, `Name must be at most ${LIMITS.author} characters`],
    },
    body: {
      type: String,
      trim: true,
      required: [true, "Reply is required"],
      maxlength: [LIMITS.body, `Reply must be at most ${LIMITS.body} characters`],
    },
    editedAt: { type: Date, default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

postSchema.index({ threadId: 1, createdAt: 1 });

postSchema.set("toJSON", {
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    ret.threadId = ret.threadId.toString();
    delete ret._id;
    return ret;
  },
});

export default model("Post", postSchema);
