import mongoose, { Schema, type Model } from "mongoose";
import type { UserAccount } from "@/types/kalpanaflix";

const ProfileSchema = new Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    avatar: { type: String, required: true },
    isKids: { type: Boolean, default: false },
    language: { type: String, default: "English" },
    maturityRating: {
      type: String,
      enum: ["U", "U/A 7+", "U/A 13+", "U/A 16+", "A"],
      default: "U/A 16+",
    },
    autoplayNext: { type: Boolean, default: true },
    autoplayPreviews: { type: Boolean, default: true },
    pin: { type: String, default: null },
    myList: { type: [String], default: [] },
    likes: { type: [String], default: [] },
    watchProgress: { type: Schema.Types.Mixed, default: {} },
    recentSearches: { type: [String], default: [] },
    notificationsRead: { type: [String], default: [] },
    reminders: { type: [String], default: [] },
  },
  { _id: false }
);

const BillingEntrySchema = new Schema(
  {
    id: { type: String, required: true },
    date: { type: String, required: true },
    description: { type: String, required: true },
    amountInr: { type: Number, required: true },
    status: {
      type: String,
      enum: ["Paid", "Refunded", "Pending"],
      default: "Paid",
    },
  },
  { _id: false }
);

const UserSchema = new Schema<UserAccount>(
  {
    id: { type: String, required: true, unique: true, index: true },
    email: { type: String, required: true, unique: true, lowercase: true, index: true },
    phone: { type: String, default: "" },
    name: { type: String, required: true },
    passwordHash: { type: String, required: true },
    planId: {
      type: String,
      enum: ["mobile", "basic", "standard", "premium"],
      default: "premium",
    },
    memberSince: { type: String, required: true },
    nextBillingDate: { type: String, required: true },
    paymentLast4: { type: String, default: "0401" },
    paymentBrand: { type: String, default: "Visa" },
    membershipStatus: {
      type: String,
      enum: ["active", "paused", "cancelled"],
      default: "active",
    },
    audioPreferences: { type: Schema.Types.Mixed, required: true },
    profiles: { type: [ProfileSchema], default: [] },
    billingHistory: { type: [BillingEntrySchema], default: [] },
    createdAt: { type: String, required: true },
  },
  { versionKey: false }
);

export const UserModel: Model<UserAccount> =
  mongoose.models.KalpanaflixUser ||
  mongoose.model<UserAccount>("KalpanaflixUser", UserSchema);
