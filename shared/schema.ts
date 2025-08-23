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

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

export type InsertTransaction = typeof transactions.$inferInsert;
export type Transaction = typeof transactions.$inferSelect;

export type RechargePlan = typeof rechargePlans.$inferSelect;
export type BillCategory = typeof billCategories.$inferSelect;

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
