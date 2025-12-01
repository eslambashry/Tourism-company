// tabby.service.js
import axios from "axios";

const TABBY_API_URL = "https://api.tabby.ai/api/v2/checkout";

export class TabbyService {
  constructor() {
    this.secretKey = process.env.TABBY_SECRET_KEY; // لازم تحط Sandbox Key هنا في Test Mode
  }

  /**
   * Create Tabby Checkout Session
   */
  async createSession({ amount, buyer, orderId }) {
    try {
      const response = await axios.post(
        TABBY_API_URL,
        {
          payment: {
            amount,
            currency: "AED",
            installments: false,
          },

          buyer: {
            name: buyer.name,
            email: buyer.email,
            phone: buyer.phone,
          },

          order: {
            reference_id: orderId,
            items: [
              {
                title: "Order Payment",
                quantity: 1,
                price: amount,
              },
            ],
          },

          merchant_urls: {
            success: "https://your-domain.com/tabby/success",
            cancel: "https://your-domain.com/tabby/cancel",
            failure: "https://your-domain.com/tabby/fail",
          },
        },
        {
          headers: {
            Authorization: `Bearer ${this.secretKey}`,
            "Content-Type": "application/json",
          },
        }
      );

      // Tabby بترجع لينك الدفع هنا
      const checkoutUrl =
        response.data.configuration.available_products[0].web_url;

      return {
        success: true,
        checkoutUrl,
      };
    } catch (error) {
      console.error("Tabby Error:", error?.response?.data || error);

      return {
        success: false,
        message: "Tabby API Error",
        error: error?.response?.data,
      };
    }
  }
}


// طريقة الاستخدام داخل controller
import { TabbyService } from "./tabby.service.js";

const tabby = new TabbyService();

export const createPayment = async (req, res) => {
  const { amount, name, email, phone } = req.body;

  const response = await tabby.createSession({
    amount,
    orderId: "ORDER_" + Date.now(),
    buyer: { name, email, phone },
  });

  res.json(response);
};