import color from "@colors/colors"
import express from "express";
import cors from 'cors'
import morgan from "morgan";
import { db } from "./src/DB/dataBaseConnection.js";
import tabbyRoutes from "./src/modules/tabby/tabby.routes.js";

const app = express();
const port = process.env.PORT || 4000;

app.use(cors());

db;

app.use(morgan("dev"));
app.use(express.json());


app.use("/api/payment/", tabbyRoutes);

app.listen(port, () => console.log("💡 "+`app port is `.yellow.bold  +  `${port} `.rainbow.bold+ "🌴 "));