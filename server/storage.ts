import {
  users,
  transactions,
  rechargePlans,
  billCategories,
  type User,
  type UpsertUser,
  type Transaction,
  type InsertTransaction,
  type RechargePlan,
  type BillCategory,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, ilike } from "drizzle-orm";

export interface IStorage {
  // User operations - mandatory for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserWallet(userId: string, amount: string): Promise<User>;

  // Transaction operations
  createTransaction(transaction: Omit<InsertTransaction, 'transactionId'>): Promise<Transaction>;
  getUserTransactions(userId: string, type?: string): Promise<Transaction[]>;
  getTransactionById(id: string): Promise<Transaction | undefined>;
  updateTransactionStatus(id: string, status: string): Promise<Transaction>;

  // Recharge operations
  getRechargePlans(operator?: string, circle?: string): Promise<RechargePlan[]>;
  
  // Bill operations
  getBillCategories(): Promise<BillCategory[]>;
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
  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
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
}

export const storage = new DatabaseStorage();
