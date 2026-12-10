import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";

import { initDb } from "./database/init";

import projectRoutes from "./routes/projectRoutes";
import taskRoutes from "./routes/taskRoutes";
import connectionRoutes from "./routes/connectionRoutes";
import templateRoutes from "./routes/templateRoutes";
import templateTaskRoutes from "./routes/templateTaskRoutes";
import templateConnectionRoutes from "./routes/templateConnectionRoutes";
import imageRoutes from "./routes/imageRoutes";

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL ?? true }));
app.use(express.json());

const uploadsPath = process.env.UPLOADS_PATH || path.join(__dirname, "uploads");
app.use("/uploads", express.static(uploadsPath));

app.get("/", (req, res) => {
  res.send("Servidor OK");
});

app.use("/api/projects", projectRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/connections", connectionRoutes);
app.use("/api/templates", templateRoutes);
app.use("/api/template-tasks", templateTaskRoutes);
app.use("/api/template-connections", templateConnectionRoutes);
app.use("/api/images", imageRoutes);

const PORT = process.env.PORT || 3000;

initDb()
  .then(() => {
    app.listen(PORT, () => console.log(`Servidor en puerto ${PORT}`));
  })
  .catch((err) => {
    console.error("Error al iniciar la base de datos:", err);
    process.exit(1);
  });