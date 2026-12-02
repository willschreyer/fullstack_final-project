import { Schema, model } from "mongoose";
import { LIMITS } from "../validation/rules.js";

const threadSchema = new Schema(
  {
    topic: {
      type: String,
      trim: true,
      required: [true, "Topic is required"],
      maxlength: [LIMITS.topic, `Topic must be at most ${LIMITS.topic} characters`],
    },
    body: {
      type: String,
      trim: true,
      default: "",
      maxlength: [LIMITS.body, `Details must be at most ${LIMITS.body} characters`],
    },
    author: {
      type: String,
      trim: true,
      required: [true, "Name is required"],
      maxlength: [LIMITS.author, `Name must be at most ${LIMITS.author} characters`],
    },
    postCount: { type: Number, default: 0, min: 0 },
    lastActivityAt: { type: Date, default: Date.now },
    editedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

threadSchema.index({ lastActivityAt: -1 });

threadSchema.set("toJSON", {
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    return ret;
  },
});

export default model("Thread", threadSchema);
