import {
  users,
  transactions,
  rechargePlans,
  billCategories,
  kycVerifications,
  paymentOrders,
  offers,
  userCashbacks,
  chatSessions,
  chatMessages,
  authTokens,
  notifications,
  type User,
  type UpsertUser,
  type Transaction,
  type InsertTransaction,
  type RechargePlan,
  type BillCategory,
  type KycVerification,
  type InsertKycVerification,
  type PaymentOrder,
  type InsertPaymentOrder,
  type Offer,
  type InsertOffer,
  type UserCashback,
  type InsertUserCashback,
  type ChatSession,
  type InsertChatSession,
  type ChatMessage,
  type InsertChatMessage,
  type AuthToken,
  type InsertAuthToken,
  type Notification,
  type InsertNotification,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, ilike, sql } from "drizzle-orm";

export interface IStorage {
  // User operations - mandatory for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserWallet(userId: string, amount: string): Promise<User>;
  getUserByPhone(phone: string): Promise<User | undefined>;
  getUserByUpiId(upiId: string): Promise<User | undefined>;

  // Transaction operations
  createTransaction(transaction: Omit<InsertTransaction, 'transactionId' | 'id' | 'createdAt'>): Promise<Transaction>;
  getUserTransactions(userId: string, type?: string): Promise<Transaction[]>;
  getTransactionById(id: string): Promise<Transaction | undefined>;
  updateTransactionStatus(id: string, status: string): Promise<Transaction>;

  // Recharge operations
  getRechargePlans(operator?: string, circle?: string): Promise<RechargePlan[]>;
  
  // Bill operations
  getBillCategories(): Promise<BillCategory[]>;

  // KYC operations
  createKycVerification(kyc: InsertKycVerification): Promise<KycVerification>;
  getUserKyc(userId: string): Promise<KycVerification | undefined>;
  updateKycStatus(id: string, status: string, remarks?: string): Promise<KycVerification>;

  // Payment Order operations
  createPaymentOrder(order: InsertPaymentOrder): Promise<PaymentOrder>;
  getPaymentOrderByRazorpayId(razorpayOrderId: string): Promise<PaymentOrder | undefined>;
  updatePaymentOrder(id: string, updates: Partial<PaymentOrder>): Promise<PaymentOrder>;

  // Offers operations
  getActiveOffers(category?: string): Promise<Offer[]>;
  createOffer(offer: InsertOffer): Promise<Offer>;
  
  // Cashback operations
  createUserCashback(cashback: InsertUserCashback): Promise<UserCashback>;
  getUserCashbacks(userId: string): Promise<UserCashback[]>;
  creditCashback(id: string): Promise<UserCashback>;

  // Chat operations
  createChatSession(session: InsertChatSession): Promise<ChatSession>;
  getChatSession(id: string): Promise<ChatSession | undefined>;
  getUserActiveChatSession(userId: string): Promise<ChatSession | undefined>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  getChatMessages(sessionId: string): Promise<ChatMessage[]>;
  closeChatSession(id: string): Promise<ChatSession>;

  // Auth Token operations
  createAuthToken(token: InsertAuthToken): Promise<AuthToken>;
  getAuthToken(refreshToken: string): Promise<AuthToken | undefined>;
  revokeAuthToken(id: string): Promise<AuthToken>;
  cleanupExpiredTokens(): Promise<void>;

  // Notification operations
  createNotification(notification: InsertNotification): Promise<Notification>;
  getUserNotifications(userId: string, limit?: number): Promise<Notification[]>;
  markNotificationAsRead(id: string): Promise<Notification>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values({
        ...userData,
        upiId: userData.email ? `${userData.email.split('@')[0]}@vibepay` : undefined,
      })
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserWallet(userId: string, amount: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ 
        walletBalance: amount,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  // Transaction operations
  async createTransaction(transaction: Omit<InsertTransaction, 'transactionId' | 'id' | 'createdAt'>): Promise<Transaction> {
    const transactionId = `VPY${Date.now()}${Math.floor(Math.random() * 1000)}`;
    const [newTransaction] = await db
      .insert(transactions)
      .values({
        ...transaction,
        transactionId,
      })
      .returning();
    return newTransaction;
  }

  async getUserTransactions(userId: string, type?: string): Promise<Transaction[]> {
    const conditions = [eq(transactions.userId, userId)];
    if (type) {
      conditions.push(eq(transactions.type, type));
    }

    return await db
      .select()
      .from(transactions)
      .where(and(...conditions))
      .orderBy(desc(transactions.createdAt));
  }

  async getTransactionById(id: string): Promise<Transaction | undefined> {
    const [transaction] = await db
      .select()
      .from(transactions)
      .where(eq(transactions.id, id));
    return transaction;
  }

  async updateTransactionStatus(id: string, status: string): Promise<Transaction> {
    const [transaction] = await db
      .update(transactions)
      .set({ status })
      .where(eq(transactions.id, id))
      .returning();
    return transaction;
  }

  // Recharge operations
  async getRechargePlans(operator?: string, circle?: string): Promise<RechargePlan[]> {
    const conditions = [];
    if (operator) {
      conditions.push(eq(rechargePlans.operator, operator));
    }
    if (circle) {
      conditions.push(eq(rechargePlans.circle, circle));
    }

    return await db
      .select()
      .from(rechargePlans)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(rechargePlans.isPopular, rechargePlans.amount);
  }

  // Bill operations
  async getBillCategories(): Promise<BillCategory[]> {
    return await db.select().from(billCategories);
  }

  // Additional user operations
  async getUserByPhone(phone: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.phoneNumber, phone));
    return user;
  }

  async getUserByUpiId(upiId: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.upiId, upiId));
    return user;
  }

  // KYC operations
  async createKycVerification(kyc: InsertKycVerification): Promise<KycVerification> {
    const [verification] = await db.insert(kycVerifications).values(kyc).returning();
    return verification;
  }

  async getUserKyc(userId: string): Promise<KycVerification | undefined> {
    const [kyc] = await db.select().from(kycVerifications).where(eq(kycVerifications.userId, userId));
    return kyc;
  }

  async updateKycStatus(id: string, status: string, remarks?: string): Promise<KycVerification> {
    const updateData: any = { status };
    if (remarks) updateData.remarks = remarks;
    if (status === 'verified') updateData.verifiedAt = new Date();

    const [kyc] = await db
      .update(kycVerifications)
      .set(updateData)
      .where(eq(kycVerifications.id, id))
      .returning();
    return kyc;
  }

  // Payment Order operations
  async createPaymentOrder(order: InsertPaymentOrder): Promise<PaymentOrder> {
    const [paymentOrder] = await db.insert(paymentOrders).values(order).returning();
    return paymentOrder;
  }

  async getPaymentOrderByRazorpayId(razorpayOrderId: string): Promise<PaymentOrder | undefined> {
    const [order] = await db
      .select()
      .from(paymentOrders)
      .where(eq(paymentOrders.razorpayOrderId, razorpayOrderId));
    return order;
  }

  async updatePaymentOrder(id: string, updates: Partial<PaymentOrder>): Promise<PaymentOrder> {
    const [order] = await db
      .update(paymentOrders)
      .set(updates)
      .where(eq(paymentOrders.id, id))
      .returning();
    return order;
  }

  // Offers operations
  async getActiveOffers(category?: string): Promise<Offer[]> {
    const conditions = [eq(offers.isActive, true)];
    
    if (category) {
      conditions.push(eq(offers.category, category));
    }

    return await db
      .select()
      .from(offers)
      .where(and(...conditions))
      .orderBy(desc(offers.createdAt));
  }

  async createOffer(offer: InsertOffer): Promise<Offer> {
    const [newOffer] = await db.insert(offers).values(offer).returning();
    return newOffer;
  }

  // Cashback operations
  async createUserCashback(cashback: InsertUserCashback): Promise<UserCashback> {
    const [newCashback] = await db.insert(userCashbacks).values(cashback).returning();
    return newCashback;
  }

  async getUserCashbacks(userId: string): Promise<UserCashback[]> {
    return await db
      .select()
      .from(userCashbacks)
      .where(eq(userCashbacks.userId, userId))
      .orderBy(desc(userCashbacks.createdAt));
  }

  async creditCashback(id: string): Promise<UserCashback> {
    const [cashback] = await db
      .update(userCashbacks)
      .set({ 
        status: 'credited',
        creditedAt: new Date()
      })
      .where(eq(userCashbacks.id, id))
      .returning();
    return cashback;
  }

  // Chat operations
  async createChatSession(session: InsertChatSession): Promise<ChatSession> {
    const [newSession] = await db.insert(chatSessions).values(session).returning();
    return newSession;
  }

  async getChatSession(id: string): Promise<ChatSession | undefined> {
    const [session] = await db.select().from(chatSessions).where(eq(chatSessions.id, id));
    return session;
  }

  async getUserActiveChatSession(userId: string): Promise<ChatSession | undefined> {
    const [session] = await db
      .select()
      .from(chatSessions)
      .where(and(
        eq(chatSessions.userId, userId),
        eq(chatSessions.status, 'active')
      ));
    return session;
  }

  async createChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const [newMessage] = await db.insert(chatMessages).values(message).returning();
    return newMessage;
  }

  async getChatMessages(sessionId: string): Promise<ChatMessage[]> {
    return await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.sessionId, sessionId))
      .orderBy(chatMessages.createdAt);
  }

  async closeChatSession(id: string): Promise<ChatSession> {
    const [session] = await db
      .update(chatSessions)
      .set({ 
        status: 'closed',
        closedAt: new Date()
      })
      .where(eq(chatSessions.id, id))
      .returning();
    return session;
  }

  // Auth Token operations
  async createAuthToken(token: InsertAuthToken): Promise<AuthToken> {
    const [authToken] = await db.insert(authTokens).values(token).returning();
    return authToken;
  }

  async getAuthToken(refreshToken: string): Promise<AuthToken | undefined> {
    const [token] = await db
      .select()
      .from(authTokens)
      .where(and(
        eq(authTokens.refreshToken, refreshToken),
        eq(authTokens.isRevoked, false)
      ));
    return token;
  }

  async revokeAuthToken(id: string): Promise<AuthToken> {
    const [token] = await db
      .update(authTokens)
      .set({ isRevoked: true })
      .where(eq(authTokens.id, id))
      .returning();
    return token;
  }

  async cleanupExpiredTokens(): Promise<void> {
    await db
      .update(authTokens)
      .set({ isRevoked: true })
      .where(sql`${authTokens.expiresAt} < NOW()`);
  }

  // Notification operations
  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [newNotification] = await db.insert(notifications).values(notification).returning();
    return newNotification;
  }

  async getUserNotifications(userId: string, limit: number = 20): Promise<Notification[]> {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt))
      .limit(limit);
  }

  async markNotificationAsRead(id: string): Promise<Notification> {
    const [notification] = await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, id))
      .returning();
    return notification;
  }
}

export const storage = new DatabaseStorage();
