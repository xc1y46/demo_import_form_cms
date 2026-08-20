import { Router } from "express";
import { getAllForms } from "../controllers/formController";

const router = Router();

router.get("/", getAllForms);

export default router;