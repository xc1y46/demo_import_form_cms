import { Router } from "express";
import { getAllFormats, deleteFormat, updateFormat, createFormat } from "../controllers/receiptFormatController";

const router = Router();

router.get("/", getAllFormats);
router.put("/", updateFormat);
router.post("/", createFormat);
router.delete("/", deleteFormat);

export default router;