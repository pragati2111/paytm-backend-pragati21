import OpenAI from "openai";

if (!process.env.OPENAI_API_KEY) {
  throw new Error("OpenAI API key not found in environment variables");
}

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export class OpenAIService {
  async generateChatResponse(userMessage: string, context?: string): Promise<string> {
    try {
      const systemPrompt = `You are a helpful customer support assistant for VibePay, a digital wallet application. 
      VibePay offers the following services:
      - Digital wallet for storing money
      - UPI payments and money transfers
      - Mobile recharges 
      - Bill payments (electricity, water, gas, etc.)
      - Add money to wallet via cards/UPI
      - KYC verification for enhanced limits
      - Cashback offers and rewards

      Be friendly, helpful, and professional. Provide clear and concise answers about VibePay services. 
      If you don't know something specific, suggest the user contact support or check the app.
      
      ${context ? `Additional context: ${context}` : ''}`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMessage }
        ],
        max_tokens: 300,
        temperature: 0.7,
      });

      return response.choices[0].message.content || "I'm sorry, I couldn't generate a response. Please try again.";
    } catch (error) {
      console.error("Error generating OpenAI response:", error);
      return "I'm currently experiencing technical difficulties. Please try again later or contact our support team.";
    }
  }

  async analyzeTransactionIssue(transactionDetails: any): Promise<string> {
    try {
      const prompt = `Analyze this transaction issue and provide helpful guidance:
      
      Transaction Type: ${transactionDetails.type}
      Amount: ₹${transactionDetails.amount}
      Status: ${transactionDetails.status}
      Description: ${transactionDetails.description}
      
      Provide clear next steps for the user to resolve any issues.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { 
            role: "system", 
            content: "You are a VibePay transaction specialist. Analyze transaction issues and provide clear, actionable solutions."
          },
          { role: "user", content: prompt }
        ],
        max_tokens: 250,
        temperature: 0.5,
      });

      return response.choices[0].message.content || "Unable to analyze this transaction. Please contact support.";
    } catch (error) {
      console.error("Error analyzing transaction:", error);
      return "I'm unable to analyze this transaction right now. Please contact our support team for assistance.";
    }
  }

  async generatePersonalizedOffer(userProfile: any): Promise<string> {
    try {
      const prompt = `Generate a personalized cashback offer for this VibePay user:
      
      Recent Activity: ${userProfile.recentTransactions || 'Mixed usage'}
      Preferred Services: ${userProfile.preferredServices || 'General'}
      Wallet Usage: ${userProfile.walletUsage || 'Regular'}
      
      Create an attractive, relevant cashback offer message (keep it under 100 words).`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { 
            role: "system", 
            content: "You are a VibePay marketing specialist. Create personalized, attractive cashback offers that feel relevant and valuable."
          },
          { role: "user", content: prompt }
        ],
        max_tokens: 150,
        temperature: 0.8,
      });

      return response.choices[0].message.content || "Special cashback offer available! Check your offers section for details.";
    } catch (error) {
      console.error("Error generating offer:", error);
      return "Check out our latest cashback offers in the Offers section!";
    }
  }

  async detectIntentAndRoute(userMessage: string): Promise<{intent: string, confidence: number, suggestedActions: string[]}> {
    try {
      const prompt = `Analyze this customer message and detect the intent. Respond with JSON only:
      
      Message: "${userMessage}"
      
      Provide response in this exact format:
      {
        "intent": "category_name",
        "confidence": 0.95,
        "suggestedActions": ["action1", "action2"]
      }
      
      Intent categories: payment_issue, recharge_problem, kyc_help, balance_inquiry, general_support, transaction_dispute, offer_inquiry`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { 
            role: "system", 
            content: "You are an intent classification system. Always respond with valid JSON only."
          },
          { role: "user", content: prompt }
        ],
        max_tokens: 150,
        temperature: 0.3,
        response_format: { type: "json_object" },
      });

      try {
        return JSON.parse(response.choices[0].message.content || '{}');
      } catch (parseError) {
        return {
          intent: "general_support",
          confidence: 0.5,
          suggestedActions: ["Contact support team"]
        };
      }
    } catch (error) {
      console.error("Error detecting intent:", error);
      return {
        intent: "general_support",
        confidence: 0.5,
        suggestedActions: ["Contact support team"]
      };
    }
  }
}

export const openaiService = new OpenAIService();