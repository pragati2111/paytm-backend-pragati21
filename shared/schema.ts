import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  decimal,
  text,
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table - mandatory for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table - mandatory for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  phoneNumber: varchar("phone_number"),
  upiId: varchar("upi_id").unique(),
  walletBalance: decimal("wallet_balance", { precision: 12, scale: 2 }).default("0.00"),
  kycVerified: boolean("kyc_verified").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const transactions = pgTable("transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  type: varchar("type").notNull(), // 'send', 'receive', 'recharge', 'bill_payment', 'add_money'
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  recipientId: varchar("recipient_id").references(() => users.id),
  recipientPhone: varchar("recipient_phone"),
  recipientUpiId: varchar("recipient_upi_id"),
  description: text("description"),
  status: varchar("status").notNull().default("pending"), // 'pending', 'success', 'failed'
  transactionId: varchar("transaction_id").unique().notNull(),
  metadata: jsonb("metadata"), // For storing additional data like recharge operator, bill details
  createdAt: timestamp("created_at").defaultNow(),
});

export const rechargePlans = pgTable("recharge_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  operator: varchar("operator").notNull(),
  circle: varchar("circle").notNull(),
  amount: decimal("amount", { precision: 8, scale: 2 }).notNull(),
  validity: varchar("validity").notNull(),
  data: varchar("data"),
  description: text("description"),
  isPopular: boolean("is_popular").default(false),
});

export const billCategories = pgTable("bill_categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  icon: varchar("icon").notNull(),
  color: varchar("color").notNull(),
});

// KYC Verification
export const kycVerifications = pgTable("kyc_verifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  aadhaarNumber: varchar("aadhaar_number"),
  panNumber: varchar("pan_number"),
  documentType: varchar("document_type").notNull(), // 'aadhaar', 'pan', 'license'
  documentUrl: varchar("document_url"), // File path or URL
  status: varchar("status").notNull().default("pending"), // 'pending', 'verified', 'rejected'
  remarks: text("remarks"),
  submittedAt: timestamp("submitted_at").defaultNow(),
  verifiedAt: timestamp("verified_at"),
});

// Payment Orders for Razorpay
export const paymentOrders = pgTable("payment_orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  razorpayOrderId: varchar("razorpay_order_id").unique().notNull(),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  currency: varchar("currency").notNull().default("INR"),
  status: varchar("status").notNull().default("created"), // 'created', 'authorized', 'captured', 'refunded', 'failed'
  paymentId: varchar("payment_id"),
  paymentMethod: varchar("payment_method"), // 'upi', 'card', 'netbanking'
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

// Offers and Cashback
export const offers = pgTable("offers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  description: text("description"),
  offerType: varchar("offer_type").notNull(), // 'cashback', 'discount', 'reward'
  category: varchar("category").notNull(), // 'recharge', 'bill_payment', 'add_money', 'send_money'
  cashbackPercentage: decimal("cashback_percentage", { precision: 5, scale: 2 }),
  maxCashback: decimal("max_cashback", { precision: 10, scale: 2 }),
  minTransactionAmount: decimal("min_transaction_amount", { precision: 10, scale: 2 }),
  validFrom: timestamp("valid_from").notNull(),
  validTo: timestamp("valid_to").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// User Cashback History
export const userCashbacks = pgTable("user_cashbacks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  offerId: varchar("offer_id").references(() => offers.id),
  transactionId: varchar("transaction_id").references(() => transactions.id),
  cashbackAmount: decimal("cashback_amount", { precision: 10, scale: 2 }).notNull(),
  status: varchar("status").notNull().default("pending"), // 'pending', 'credited', 'expired'
  creditedAt: timestamp("credited_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Chat Support
export const chatSessions = pgTable("chat_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  status: varchar("status").notNull().default("active"), // 'active', 'closed'
  createdAt: timestamp("created_at").defaultNow(),
  closedAt: timestamp("closed_at"),
});

export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").references(() => chatSessions.id).notNull(),
  sender: varchar("sender").notNull(), // 'user', 'bot', 'agent'
  message: text("message").notNull(),
  metadata: jsonb("metadata"), // For storing additional data
  createdAt: timestamp("created_at").defaultNow(),
});

// User Authentication Tokens (for JWT)
export const authTokens = pgTable("auth_tokens", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  refreshToken: text("refresh_token").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  isRevoked: boolean("is_revoked").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Notifications
export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  title: varchar("title").notNull(),
  message: text("message").notNull(),
  type: varchar("type").notNull(), // 'transaction', 'offer', 'kyc', 'system'
  isRead: boolean("is_read").default(false),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

export type InsertTransaction = typeof transactions.$inferInsert;
export type Transaction = typeof transactions.$inferSelect;

export type RechargePlan = typeof rechargePlans.$inferSelect;
export type BillCategory = typeof billCategories.$inferSelect;

export type InsertKycVerification = typeof kycVerifications.$inferInsert;
export type KycVerification = typeof kycVerifications.$inferSelect;

export type InsertPaymentOrder = typeof paymentOrders.$inferInsert;
export type PaymentOrder = typeof paymentOrders.$inferSelect;

export type InsertOffer = typeof offers.$inferInsert;
export type Offer = typeof offers.$inferSelect;

export type InsertUserCashback = typeof userCashbacks.$inferInsert;
export type UserCashback = typeof userCashbacks.$inferSelect;

export type InsertChatSession = typeof chatSessions.$inferInsert;
export type ChatSession = typeof chatSessions.$inferSelect;

export type InsertChatMessage = typeof chatMessages.$inferInsert;
export type ChatMessage = typeof chatMessages.$inferSelect;

export type InsertAuthToken = typeof authTokens.$inferInsert;
export type AuthToken = typeof authTokens.$inferSelect;

export type InsertNotification = typeof notifications.$inferInsert;
export type Notification = typeof notifications.$inferSelect;

export const insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true,
  createdAt: true,
  transactionId: true,
});

export const sendMoneySchema = z.object({
  recipient: z.string().min(1, "Recipient is required"),
  amount: z.string().min(1, "Amount is required"),
  message: z.string().optional(),
});

export const rechargeSchema = z.object({
  phoneNumber: z.string().min(10, "Valid phone number required"),
  operator: z.string().min(1, "Operator is required"),
  circle: z.string().min(1, "Circle is required"),
  amount: z.string().min(1, "Amount is required"),
});

export const billPaymentSchema = z.object({
  category: z.string().min(1, "Category is required"),
  billNumber: z.string().min(1, "Bill number is required"),
  amount: z.string().min(1, "Amount is required"),
});

// KYC Validation Schemas
export const kycVerificationSchema = z.object({
  documentType: z.enum(["aadhaar", "pan", "license"]),
  aadhaarNumber: z.string().optional(),
  panNumber: z.string().optional(),
  documentUrl: z.string().optional(),
});

// Payment Order Schema
export const createPaymentOrderSchema = z.object({
  amount: z.string().min(1, "Amount is required"),
});

// Razorpay Webhook Schema
export const razorpayWebhookSchema = z.object({
  razorpayOrderId: z.string(),
  paymentId: z.string(),
  status: z.enum(["authorized", "captured", "failed"]),
  paymentMethod: z.string().optional(),
});

// Chat Message Schema
export const chatMessageSchema = z.object({
  message: z.string().min(1, "Message is required"),
});
