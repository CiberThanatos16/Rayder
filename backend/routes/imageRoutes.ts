import { Router } from "express";
import { upload } from "../middleware/upload";
import { projectImage } from "../controllers/projectImageController";
import { taskImage } from "../controllers/taskImageController";
import { templateImage } from "../controllers/templateImageController";

const router = Router();

// Portada de proyecto
router.post("/project/:id", upload.single("image"), projectImage.uploadImage);
router.get("/project/:id", projectImage.getImage);
router.delete("/project/:id", projectImage.deleteImage);

// Imagen de tarea
router.post("/task/:id", upload.single("image"), taskImage.uploadImage);
router.get("/task/:id", taskImage.getImage);
router.delete("/task/:id", taskImage.deleteImage);

// Portada de plantilla
router.post("/template/:id", upload.single("image"), templateImage.uploadImage);
router.get("/template/:id", templateImage.getImage);
router.delete("/template/:id", templateImage.deleteImage);

export default router;