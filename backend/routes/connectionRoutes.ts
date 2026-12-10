import { Router } from "express";
import { getConnectionsByProject, createConnection, deleteConnection } from "../controllers/connectionController";

const router = Router();

router.get("/", getConnectionsByProject);
router.post("/", createConnection);
router.delete("/:id", deleteConnection);

export default router;