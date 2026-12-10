import { Router } from "express";
import {
    getTasks,
    getTaskById,
    createTask,
    updateTask,
    deleteTask,
    updateTaskPosition,
    updateTaskCompleted
} from "../controllers/taskController";

const router = Router();

router.get("/", getTasks);
router.get("/:id", getTaskById);
router.post("/", createTask);
router.put("/:id", updateTask);
router.delete("/:id", deleteTask);
router.patch("/:id/position", updateTaskPosition);
router.patch("/:id/completed", updateTaskCompleted);

export default router;