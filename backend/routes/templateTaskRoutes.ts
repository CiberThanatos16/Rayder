import { Router } from "express";
import {
    getTemplateTasks,
    createTemplateTask,
    updateTemplateTaskPosition,
    updateTemplateTask,
    deleteTemplateTask,
} from "../controllers/templateTaskController";

const router = Router();

router.get("/", getTemplateTasks);
router.post("/", createTemplateTask);
router.put("/:id", updateTemplateTask);
router.patch("/:id/position", updateTemplateTaskPosition);
router.delete("/:id", deleteTemplateTask);

export default router;