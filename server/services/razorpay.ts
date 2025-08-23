import Razorpay from "razorpay";
import { storage } from "../storage";
import { nanoid } from "nanoid";
import crypto from "crypto";

if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
  throw new Error("Razorpay credentials not found in environment variables");
}

export const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

export interface CreateOrderParams {
  amount: number; // in paisa (₹1 = 100 paisa)
  currency?: string;
  receipt?: string;
  notes?: Record<string, string>;
}

export class RazorpayService {
  async createOrder(userId: string, params: CreateOrderParams) {
    const receipt = params.receipt || `receipt_${nanoid()}`;
    
    try {
      // Create order in Razorpay
      const razorpayOrder = await razorpay.orders.create({
        amount: params.amount,
        currency: params.currency || "INR",
        receipt,
        notes: params.notes || {},
      });

      // Store in our database
      const paymentOrder = await storage.createPaymentOrder({
        userId,
        razorpayOrderId: razorpayOrder.id,
        amount: (params.amount / 100).toString(), // Convert paisa to rupees
        currency: params.currency || "INR",
        status: "created",
      });

      return {
        razorpayOrder,
        paymentOrder,
      };
    } catch (error) {
      console.error("Error creating Razorpay order:", error);
      throw new Error("Failed to create payment order");
    }
  }

  async verifyPayment(
    razorpayOrderId: string,
    razorpayPaymentId: string,
    razorpaySignature: string
  ) {
    try {
      // Verify signature using Razorpay's built-in method
      const hmac = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!);
      hmac.update(razorpayOrderId + "|" + razorpayPaymentId);
      const generatedSignature = hmac.digest("hex");

      if (generatedSignature !== razorpaySignature) {
        throw new Error("Invalid payment signature");
      }

      // Update payment order status
      const paymentOrder = await storage.getPaymentOrderByRazorpayId(razorpayOrderId);
      if (!paymentOrder) {
        throw new Error("Payment order not found");
      }

      const updatedOrder = await storage.updatePaymentOrder(paymentOrder.id, {
        status: "captured",
        paymentId: razorpayPaymentId,
        completedAt: new Date(),
      });

      // Add money to user's wallet
      const user = await storage.getUser(paymentOrder.userId);
      if (!user) {
        throw new Error("User not found");
      }

      const newBalance = (
        parseFloat(user.walletBalance || "0") + parseFloat(paymentOrder.amount)
      ).toFixed(2);

      await storage.updateUserWallet(paymentOrder.userId, newBalance);

      // Create transaction record
      await storage.createTransaction({
        userId: paymentOrder.userId,
        type: "add_money",
        amount: paymentOrder.amount,
        description: `Added money via ${updatedOrder.paymentMethod || "online payment"}`,
        status: "success",
        metadata: {
          razorpayOrderId,
          razorpayPaymentId,
          paymentMethod: updatedOrder.paymentMethod,
        },
      });

      // Create notification
      await storage.createNotification({
        userId: paymentOrder.userId,
        title: "Money Added Successfully",
        message: `₹${paymentOrder.amount} has been added to your wallet`,
        type: "transaction",
        metadata: {
          transactionType: "add_money",
          amount: paymentOrder.amount,
        },
      });

      return updatedOrder;
    } catch (error) {
      console.error("Error verifying payment:", error);
      throw error;
    }
  }

  async handleWebhook(event: any) {
    try {
      const { payload } = event;
      const paymentEntity = payload.payment.entity;

      const paymentOrder = await storage.getPaymentOrderByRazorpayId(
        paymentEntity.order_id
      );

      if (!paymentOrder) {
        console.error("Payment order not found for webhook:", paymentEntity.order_id);
        return;
      }

      // Update payment order based on webhook event
      const updates: any = {
        paymentId: paymentEntity.id,
        paymentMethod: paymentEntity.method,
      };

      switch (event.event) {
        case "payment.captured":
          updates.status = "captured";
          updates.completedAt = new Date();
          break;
        case "payment.failed":
          updates.status = "failed";
          break;
        default:
          console.log("Unhandled webhook event:", event.event);
          return;
      }

      await storage.updatePaymentOrder(paymentOrder.id, updates);

      // Handle successful payment
      if (event.event === "payment.captured") {
        const user = await storage.getUser(paymentOrder.userId);
        if (user) {
          const newBalance = (
            parseFloat(user.walletBalance || "0") + parseFloat(paymentOrder.amount)
          ).toFixed(2);
          
          await storage.updateUserWallet(paymentOrder.userId, newBalance);

          await storage.createTransaction({
            userId: paymentOrder.userId,
            type: "add_money",
            amount: paymentOrder.amount,
            description: `Added money via ${paymentEntity.method}`,
            status: "success",
            metadata: {
              razorpayOrderId: paymentEntity.order_id,
              razorpayPaymentId: paymentEntity.id,
              paymentMethod: paymentEntity.method,
            },
          });
        }
      }

      console.log("Webhook processed successfully:", event.event);
    } catch (error) {
      console.error("Error processing webhook:", error);
      throw error;
    }
  }

  async refundPayment(paymentId: string, amount?: number) {
    try {
      const refund = await razorpay.payments.refund(paymentId, {
        amount: amount ? amount * 100 : undefined, // Convert to paisa
      });

      return refund;
    } catch (error) {
      console.error("Error processing refund:", error);
      throw new Error("Failed to process refund");
    }
  }
}

export const razorpayService = new RazorpayService();