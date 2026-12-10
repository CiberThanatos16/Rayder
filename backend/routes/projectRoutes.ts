import { Router } from "express";

import {
    getProjects,
    getProjectById,
    getProjectsWithoutTemplate,

    createProject,
    updateProject,
    deleteProject,
    
    updateProjectView
} from "../controllers/projectController";

import { applyTemplateToNewProject } from "../controllers/templateController";

const router = Router();

router.get("/without-template", getProjectsWithoutTemplate);//
router.patch("/:id/view", updateProjectView);

router.get("/", getProjects);
router.get("/:id", getProjectById);

router.post("/", createProject);
router.put("/:id", updateProject);
router.delete("/:id", deleteProject);

router.post("/from-template", applyTemplateToNewProject);

export default router;