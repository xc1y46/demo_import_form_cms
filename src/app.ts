import express from "express";
import cors from "cors";
import receiptRoutes from "./routes/receiptRoutes";
import receiptFormatRoutes from "./routes/receiptFormatRoutes";

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/receipt", receiptRoutes);
app.use("/api/receiptFormat", receiptFormatRoutes);

export default app;