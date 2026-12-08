

// import mongoose from "mongoose";

// const userSchema = new mongoose.Schema({
//   name: { type: String, required: true, trim: true },
//   email: { type: String, required: true, unique: true, lowercase: true, trim: true },
//   password: { type: String, required: true },
//   role: { type: String, enum: ["Admin", "Staff", "Member"], default: "Member" },
//   phone: String,
//   memberCode: String
// }, { timestamps: true });

// const itemSchema = new mongoose.Schema({
//   title: { type: String, required: true, trim: true },
//   author: String,
//   director: String,
//   isbn: String,
//   category: String,
//   description: String,
//   image: String,
//   owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
//   totalCopies: { type: Number, default: 1, min: 0 },
//   availableCopies: { type: Number, default: 1, min: 0 }
// }, { timestamps: true });

// const loanSchema = new mongoose.Schema({
//   member: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
//   item: { type: mongoose.Schema.Types.ObjectId, required: true },
//   itemType: { type: String, enum: ["Book", "DVD"], required: true },
//   itemTitle: String,
//   issueDate: { type: Date, default: Date.now },
//   dueDate: { type: Date, required: true },
//   returnDate: Date,
//   status: { type: String, enum: ["Issued", "Returned"], default: "Issued" },
//   fine: { type: Number, default: 0 },
//   finePaid: { type: Boolean, default: false }
// }, { timestamps: true });

// const paymentSchema = new mongoose.Schema({
//   loan: { type: mongoose.Schema.Types.ObjectId, ref: "Loan", required: true },
//   member: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
//   amount: { type: Number, required: true },
//   method: { type: String, enum: ["JazzCash", "Easypaisa"], required: true },
//   walletAccount: { type: String, required: true },
//   transactionRef: { type: String, required: true, unique: true },
//   status: { type: String, enum: ["Pending", "Verified", "Rejected"], default: "Verified" }
// }, { timestamps: true });

// export const User = mongoose.model("User", userSchema);
// export const Book = mongoose.model("Book", itemSchema);
// export const DVD = mongoose.model("DVD", itemSchema);
// export const Loan = mongoose.model("Loan", loanSchema);
// export const Payment = mongoose.model("Payment", paymentSchema);

import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ["Admin", "Staff", "Member"],
    default: "Member"
  },
  phone: String,
  memberCode: String
}, { timestamps: true });

const itemSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  author: String,
  director: String,
  isbn: String,
  category: String,
  description: String,
  image: String,
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
    index: true
  },
  totalCopies: {
    type: Number,
    default: 1,
    min: 0
  },
  availableCopies: {
    type: Number,
    default: 1,
    min: 0
  }
}, { timestamps: true });

const loanSchema = new mongoose.Schema({
  member: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  item: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  itemType: {
    type: String,
    enum: ["Book", "DVD"],
    required: true
  },
  itemTitle: String,
  issueDate: {
    type: Date,
    default: Date.now
  },
  dueDate: {
    type: Date,
    required: true
  },
  returnDate: Date,
  status: {
    type: String,
    enum: ["Issued", "Returned"],
    default: "Issued"
  },
  fine: {
    type: Number,
    default: 0
  },
  finePaid: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

const paymentSchema = new mongoose.Schema({
  loan: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Loan",
    required: true
  },
  member: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  method: {
    type: String,
    enum: ["JazzCash", "Easypaisa"],
    required: true
  },
  walletAccount: {
    type: String,
    required: true
  },
  transactionRef: {
    type: String,
    required: true,
    unique: true
  },
  status: {
    type: String,
    enum: ["Pending", "Verified", "Rejected"],
    default: "Verified"
  }
}, { timestamps: true });

export const User = mongoose.model("User", userSchema);
export const Book = mongoose.model("Book", itemSchema);
export const DVD = mongoose.model("DVD", itemSchema);
export const Loan = mongoose.model("Loan", loanSchema);
export const Payment = mongoose.model("Payment", paymentSchema);
