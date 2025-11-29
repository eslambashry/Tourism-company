import express from "express";

import color from "@colors/colors"
import cors from 'cors'
import morgan from "morgan";
import { db } from "./src/DB/dataBaseConnection.js";


const app = express();
const port = process.env.PORT || 4000;

app.use(cors());

db;

app.use(morgan("dev"));
app.use(express.json());

app.listen(port, () => console.log("💡 "+`app port is `.yellow.bold  +  `${port} `.rainbow.bold+ "🌴 ")); 
