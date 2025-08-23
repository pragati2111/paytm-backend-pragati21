import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { 
  sendMoneySchema, 
  rechargeSchema, 
  billPaymentSchema,
  insertTransactionSchema 
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Wallet routes
  app.get('/api/wallet/balance', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json({ balance: user?.walletBalance || "0.00" });
    } catch (error) {
      console.error("Error fetching wallet balance:", error);
      res.status(500).json({ message: "Failed to fetch wallet balance" });
    }
  });

  app.post('/api/wallet/add-money', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { amount } = req.body;
      
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const currentBalance = parseFloat(user.walletBalance || "0");
      const newBalance = (currentBalance + parseFloat(amount)).toFixed(2);
      
      await storage.updateUserWallet(userId, newBalance);
      
      // Create transaction record
      await storage.createTransaction({
        userId,
        type: 'add_money',
        amount,
        description: 'Money added to wallet',
        status: 'success',
      });

      res.json({ success: true, newBalance });
    } catch (error) {
      console.error("Error adding money:", error);
      res.status(500).json({ message: "Failed to add money" });
    }
  });

  // Transaction routes
  app.get('/api/transactions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { type } = req.query;
      
      const transactions = await storage.getUserTransactions(userId, type);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });

  app.post('/api/transactions/send-money', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = sendMoneySchema.parse(req.body);
      
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const currentBalance = parseFloat(user.walletBalance || "0");
      const amount = parseFloat(validatedData.amount);
      
      if (currentBalance < amount) {
        return res.status(400).json({ message: "Insufficient balance" });
      }

      // Deduct from sender
      const newBalance = (currentBalance - amount).toFixed(2);
      await storage.updateUserWallet(userId, newBalance);

      // Create transaction
      const transaction = await storage.createTransaction({
        userId,
        type: 'send',
        amount: validatedData.amount,
        recipientPhone: validatedData.recipient,
        description: validatedData.message || 'Money sent',
        status: 'success',
      });

      res.json({ success: true, transaction });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error sending money:", error);
      res.status(500).json({ message: "Failed to send money" });
    }
  });

  app.post('/api/transactions/recharge', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = rechargeSchema.parse(req.body);
      
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const currentBalance = parseFloat(user.walletBalance || "0");
      const amount = parseFloat(validatedData.amount);
      
      if (currentBalance < amount) {
        return res.status(400).json({ message: "Insufficient balance" });
      }

      // Deduct from wallet
      const newBalance = (currentBalance - amount).toFixed(2);
      await storage.updateUserWallet(userId, newBalance);

      // Create transaction
      const transaction = await storage.createTransaction({
        userId,
        type: 'recharge',
        amount: validatedData.amount,
        description: `Mobile recharge for ${validatedData.phoneNumber}`,
        status: 'success',
        metadata: {
          phoneNumber: validatedData.phoneNumber,
          operator: validatedData.operator,
          circle: validatedData.circle,
        },
      });

      res.json({ success: true, transaction });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error processing recharge:", error);
      res.status(500).json({ message: "Failed to process recharge" });
    }
  });

  app.post('/api/transactions/bill-payment', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = billPaymentSchema.parse(req.body);
      
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const currentBalance = parseFloat(user.walletBalance || "0");
      const amount = parseFloat(validatedData.amount);
      
      if (currentBalance < amount) {
        return res.status(400).json({ message: "Insufficient balance" });
      }

      // Deduct from wallet
      const newBalance = (currentBalance - amount).toFixed(2);
      await storage.updateUserWallet(userId, newBalance);

      // Create transaction
      const transaction = await storage.createTransaction({
        userId,
        type: 'bill_payment',
        amount: validatedData.amount,
        description: `${validatedData.category} bill payment`,
        status: 'success',
        metadata: {
          category: validatedData.category,
          billNumber: validatedData.billNumber,
        },
      });

      res.json({ success: true, transaction });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error processing bill payment:", error);
      res.status(500).json({ message: "Failed to process bill payment" });
    }
  });

  // Recharge plans
  app.get('/api/recharge/plans', async (req, res) => {
    try {
      const { operator, circle } = req.query;
      const plans = await storage.getRechargePlans(operator as string, circle as string);
      res.json(plans);
    } catch (error) {
      console.error("Error fetching recharge plans:", error);
      res.status(500).json({ message: "Failed to fetch recharge plans" });
    }
  });

  // Bill categories
  app.get('/api/bills/categories', async (req, res) => {
    try {
      const categories = await storage.getBillCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching bill categories:", error);
      res.status(500).json({ message: "Failed to fetch bill categories" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
