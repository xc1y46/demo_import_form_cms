import { Router } from "express";
import { getAllReceipts, getReceipt, deleteReceipt, updateReceipt, createReceipt } from "../controllers/receiptController";

const router = Router();

router.get("/", (req, res, next) => {
    if (req.query.id) return getReceipt(req, res);
    return getAllReceipts(req, res);
});
router.delete("/", deleteReceipt);
router.put("/", updateReceipt);
router.post("/", createReceipt);

export default router;