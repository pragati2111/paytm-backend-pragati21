import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { 
  sendMoneySchema, 
  rechargeSchema, 
  billPaymentSchema,
  insertTransactionSchema,
  createPaymentOrderSchema,
  razorpayWebhookSchema,
  kycVerificationSchema,
  chatMessageSchema
} from "@shared/schema";
import { z } from "zod";
import { razorpayService } from "./services/razorpay";
import { openaiService } from "./services/openai";
import { db } from "./db";
import { billCategories } from "@shared/schema";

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

  // Razorpay payment routes
  app.post('/api/payments/create-order', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = createPaymentOrderSchema.parse(req.body);
      
      const amountInPaisa = parseFloat(validatedData.amount) * 100; // Convert to paisa
      
      const { razorpayOrder, paymentOrder } = await razorpayService.createOrder(userId, {
        amount: amountInPaisa,
        notes: {
          userId,
          purpose: 'wallet_topup'
        }
      });

      res.json({
        orderId: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
      });
    } catch (error) {
      console.error("Error creating payment order:", error);
      res.status(500).json({ message: "Failed to create payment order" });
    }
  });

  app.post('/api/payments/verify', isAuthenticated, async (req: any, res) => {
    try {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
      
      const result = await razorpayService.verifyPayment(
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature
      );

      res.json({ success: true, payment: result });
    } catch (error) {
      console.error("Error verifying payment:", error);
      res.status(400).json({ message: (error as Error).message || "Payment verification failed" });
    }
  });

  app.post('/api/payments/webhook', async (req, res) => {
    try {
      await razorpayService.handleWebhook(req.body);
      res.status(200).json({ status: 'ok' });
    } catch (error) {
      console.error("Error handling webhook:", error);
      res.status(500).json({ message: "Webhook processing failed" });
    }
  });

  // Fallback add money (for testing without Razorpay)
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
        description: 'Money added to wallet (Test)',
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

  // Seed bill categories (for development)
  app.post('/api/admin/seed-bill-categories', async (req, res) => {
    try {
      const categories = [
        { name: "Electricity", icon: "⚡", color: "#F59E0B" },
        { name: "Water", icon: "💧", color: "#3B82F6" },
        { name: "Gas", icon: "🔥", color: "#EF4444" },
        { name: "Internet", icon: "🌐", color: "#8B5CF6" },
        { name: "Cable TV", icon: "📺", color: "#10B981" },
        { name: "Insurance", icon: "🛡️", color: "#6366F1" },
      ];

      const createdCategories = [];
      for (const category of categories) {
        // Use insert directly since we don't have createBillCategory method
        const [created] = await db.insert(billCategories).values(category).returning();
        createdCategories.push(created);
      }

      res.json({ success: true, categories: createdCategories });
    } catch (error) {
      console.error("Error seeding bill categories:", error);
      res.status(500).json({ message: "Failed to seed bill categories" });
    }
  });

  // KYC routes
  app.post('/api/kyc/submit', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = kycVerificationSchema.parse(req.body);
      
      const existingKyc = await storage.getUserKyc(userId);
      if (existingKyc && existingKyc.status === 'verified') {
        return res.status(400).json({ message: "KYC already verified" });
      }

      const kyc = await storage.createKycVerification({
        userId,
        ...validatedData,
      });

      res.json({ success: true, kyc });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error submitting KYC:", error);
      res.status(500).json({ message: "Failed to submit KYC" });
    }
  });

  app.get('/api/kyc/status', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const kyc = await storage.getUserKyc(userId);
      res.json(kyc || { status: 'not_submitted' });
    } catch (error) {
      console.error("Error fetching KYC status:", error);
      res.status(500).json({ message: "Failed to fetch KYC status" });
    }
  });

  // Offers routes
  app.get('/api/offers', isAuthenticated, async (req: any, res) => {
    try {
      const { category } = req.query;
      const offers = await storage.getActiveOffers(category as string);
      res.json(offers);
    } catch (error) {
      console.error("Error fetching offers:", error);
      res.status(500).json({ message: "Failed to fetch offers" });
    }
  });

  // Admin endpoint to seed sample offers (for development)
  app.post('/api/admin/seed-offers', async (req, res) => {
    try {
      const sampleOffers = [
        {
          title: "🎉 Recharge Cashback",
          description: "Get 5% cashback on all mobile recharges above ₹199",
          offerType: "cashback",
          category: "recharge",
          cashbackPercentage: "5.00",
          maxCashback: "50.00",
          minTransactionAmount: "199.00",
          validFrom: new Date(),
          validTo: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        },
        {
          title: "💡 Bill Payment Bonus",
          description: "Earn 3% cashback on electricity bill payments",
          offerType: "cashback",
          category: "bill_payment",
          cashbackPercentage: "3.00",
          maxCashback: "100.00",
          minTransactionAmount: "500.00",
          validFrom: new Date(),
          validTo: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days
        },
        {
          title: "💰 Add Money Reward",
          description: "Get ₹25 bonus when you add ₹1000 or more",
          offerType: "reward",
          category: "add_money",
          cashbackPercentage: null,
          maxCashback: "25.00",
          minTransactionAmount: "1000.00",
          validFrom: new Date(),
          validTo: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        },
        {
          title: "🚀 Send Money Cashback",
          description: "2% cashback on money transfers to friends & family",
          offerType: "cashback",
          category: "send_money",
          cashbackPercentage: "2.00",
          maxCashback: "20.00",
          minTransactionAmount: "100.00",
          validFrom: new Date(),
          validTo: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000), // 20 days
        }
      ];

      const createdOffers = [];
      for (const offer of sampleOffers) {
        const created = await storage.createOffer(offer);
        createdOffers.push(created);
      }

      res.json({ success: true, offers: createdOffers });
    } catch (error) {
      console.error("Error seeding offers:", error);
      res.status(500).json({ message: "Failed to seed offers" });
    }
  });

  app.get('/api/cashbacks', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const cashbacks = await storage.getUserCashbacks(userId);
      res.json(cashbacks);
    } catch (error) {
      console.error("Error fetching cashbacks:", error);
      res.status(500).json({ message: "Failed to fetch cashbacks" });
    }
  });

  // Chat routes
  app.post('/api/chat/start', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Check if user has an active session
      let session = await storage.getUserActiveChatSession(userId);
      
      if (!session) {
        session = await storage.createChatSession({ userId });
      }

      res.json({ sessionId: session.id });
    } catch (error) {
      console.error("Error starting chat:", error);
      res.status(500).json({ message: "Failed to start chat" });
    }
  });

  app.post('/api/chat/message', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { sessionId } = req.query;
      const validatedData = chatMessageSchema.parse(req.body);
      
      const session = await storage.getChatSession(sessionId as string);
      if (!session || session.userId !== userId) {
        return res.status(404).json({ message: "Chat session not found" });
      }

      // Store user message
      await storage.createChatMessage({
        sessionId: session.id,
        sender: 'user',
        message: validatedData.message,
      });

      // Generate AI response using OpenAI
      const botResponse = await openaiService.generateChatResponse(validatedData.message);
      
      const botMessage = await storage.createChatMessage({
        sessionId: session.id,
        sender: 'bot',
        message: botResponse,
      });

      res.json({ success: true, response: botMessage.message });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error sending chat message:", error);
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  app.get('/api/chat/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { sessionId } = req.query;
      
      const session = await storage.getChatSession(sessionId as string);
      if (!session || session.userId !== userId) {
        return res.status(404).json({ message: "Chat session not found" });
      }

      const messages = await storage.getChatMessages(session.id);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching chat messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  // Notifications routes
  app.get('/api/notifications', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { limit } = req.query;
      const notifications = await storage.getUserNotifications(userId, parseInt(limit as string) || 20);
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  app.put('/api/notifications/:id/read', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const notification = await storage.markNotificationAsRead(id);
      res.json(notification);
    } catch (error) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ message: "Failed to mark notification as read" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
