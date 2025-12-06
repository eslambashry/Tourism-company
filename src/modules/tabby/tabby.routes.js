import { Router } from "express";
import { testTabbyPayment } from "./tabby.controller.js";

const tabbyRoutes = Router();

tabbyRoutes.post("/tabby/test", testTabbyPayment);

export default tabbyRoutes;
