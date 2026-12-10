import { Router } from "express";
import { getTemplateConnections, createTemplateConnection } from "../controllers/templateConnectionController";

const router = Router();

router.get("/", getTemplateConnections);
router.post("/", createTemplateConnection);

export default router;