import { TabbyService } from "../../integrations/payment/tabby.service.js";

const tabby = new TabbyService();

export const testTabbyPayment = async (req, res) => {
  const { amount, name, email, phone } = req.body;

  const result = await tabby.createSession({
    amount,
    orderId: "TEST_ORDER_" + Date.now(),
    buyer: { name, email, phone }
  });

  res.json(result);
};
