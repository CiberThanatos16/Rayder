import { Router } from "express";
import {
    getTemplates,
    getTemplateDetail,
    getProjectsByTemplate,
    getTemplateById,
    createTemplate,
    deleteTemplate,
    updateTemplate,
    updateTemplatetView
} from "../controllers/templateController";

const router = Router();

router.put("/:id", updateTemplate);

router.patch("/:id/view", updateTemplatetView);
router.get("/:id", getTemplateById);

router.get("/", getTemplates);
router.get("/:id", getTemplateDetail);
router.get("/:id/projects", getProjectsByTemplate);
router.post("/", createTemplate);
router.delete("/:id", deleteTemplate);

export default router;