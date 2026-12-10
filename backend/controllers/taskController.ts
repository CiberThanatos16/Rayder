import { Request, Response } from "express";
import { run, get, all } from "../database/db";
import { Task } from "../types/models";
import { taskImage } from "./taskImageController";

export async function getTasks(req: Request, res: Response) {
    try {
        // Permite filtrar por proyecto: /tasks?id_project=1
        const { id_project } = req.query;
        const sql = id_project
            ? "SELECT * FROM task WHERE id_project = ?"
            : "SELECT * FROM task";
        const params = id_project ? [id_project] : [];
        const tasks = await all<Task>(sql, params);
        res.json(tasks);
    } catch (err) {
        res.status(500).json({ error: (err as Error).message });
    }
}

export async function getTaskById(req: Request, res: Response) {
    try {
        const task = await get<Task>("SELECT * FROM task WHERE id = ?", [req.params.id]);
        if (!task) return res.status(404).json({ error: "Tarea no encontrada" });
        res.json(task);
    } catch (err) {
        res.status(500).json({ error: (err as Error).message });
    }
}

export async function createTask(req: Request, res: Response) {
    try {
        const { id_project, title, description } = req.body;
        const result = await run(
            "INSERT INTO task (id_project, title, description, completed) VALUES (?, ?, ?, 0)",
            [id_project, title, description]
        );
        res.status(201).json({ id: result.lastID, id_project, title, description, completed: 0 });
    } catch (err) {
        res.status(500).json({ error: (err as Error).message });
    }
}

export async function updateTask(req: Request, res: Response) {
    try {
        const { title, description, completed } = req.body;
        const result = await run(
            "UPDATE task SET title = ?, description = ?, completed = ? WHERE id = ?",
            [title, description, completed ? 1 : 0, req.params.id]
        );
        if (result.changes === 0) return res.status(404).json({ error: "Tarea no encontrada" });
        res.json({ id: Number(req.params.id), title, description, completed: completed ? 1 : 0 });
    } catch (err) {
        res.status(500).json({ error: (err as Error).message });
    }
}

export async function deleteTask(req: Request, res: Response) {
    try {
        await taskImage.deleteImageForId(String(req.params.id));
        await run("DELETE FROM connection WHERE from_task = ? OR to_task = ?", [req.params.id, req.params.id]);
        const result = await run("DELETE FROM task WHERE id = ?", [req.params.id]);
        if (result.changes === 0) return res.status(404).json({ error: "Tarea no encontrada" });
        res.status(204).send();
    } catch (err) {
        res.status(500).json({ error: (err as Error).message });
    }
}

//============ ACTUALIZAR POSICION DE CARTAS EN LOS PROYECTOS ==================
export async function updateTaskPosition(req: Request, res: Response) {
    try {
        const { pos_x, pos_y } = req.body;
        const result = await run(
            "UPDATE task SET pos_x = ?, pos_y = ? WHERE id = ?",
            [pos_x, pos_y, req.params.id]
        );
        if (result.changes === 0) return res.status(404).json({ error: "Tarea no encontrada" });
        res.json({ id: Number(req.params.id), pos_x, pos_y });
    } catch (err) {
        res.status(500).json({ error: (err as Error).message });
    }
}

// ===================== Completar tarea del CHECKBOX DE LA TAREA ======================
export async function updateTaskCompleted(req: Request, res: Response) {
    try {
        const { completed } = req.body;
        const result = await run(
            "UPDATE task SET completed = ? WHERE id = ?",
            [completed ? 1 : 0, req.params.id]
        );
        if (result.changes === 0) return res.status(404).json({ error: "Tarea no encontrada" });
        res.json({ id: Number(req.params.id), completed: completed ? 1 : 0 });
    } catch (err) {
        res.status(500).json({ error: (err as Error).message });
    }
}