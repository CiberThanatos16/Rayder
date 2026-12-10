import { Request, Response } from "express";
import { run, all } from "../database/db";
import { TemplateTask } from "../types/models";

export async function getTemplateTasks(req: Request, res: Response) {
    try {
        const { id_template } = req.query;
        const tasks = await all<TemplateTask>(
            "SELECT * FROM template_task WHERE id_template = ?",
            [id_template]
        );
        res.json(tasks);
    } catch (err) {
        res.status(500).json({ error: (err as Error).message });
    }
}

export async function createTemplateTask(req: Request, res: Response) {
    try {
        const { id_template, title, description } = req.body;
        const result = await run(
            "INSERT INTO template_task (id_template, title, description, pos_x, pos_y) VALUES (?, ?, ?, 0, 0)",
            [id_template, title, description]
        );
        res.status(201).json({ id: result.lastID, id_template, title, description, pos_x: 0, pos_y: 0 });
    } catch (err) {
        res.status(500).json({ error: (err as Error).message });
    }
}

export async function updateTemplateTaskPosition(req: Request, res: Response) {
    try {
        const { pos_x, pos_y } = req.body;
        const result = await run(
            "UPDATE template_task SET pos_x = ?, pos_y = ? WHERE id = ?",
            [pos_x, pos_y, req.params.id]
        );
        if (result.changes === 0) return res.status(404).json({ error: "Task de plantilla no encontrada" });
        res.json({ id: Number(req.params.id), pos_x, pos_y });
    } catch (err) {
        res.status(500).json({ error: (err as Error).message });
    }
}

export async function updateTemplateTask(req: Request, res: Response) {
    try {
        const { title, description } = req.body;
        const result = await run(
            "UPDATE template_task SET title = ?, description = ? WHERE id = ?",
            [title, description, req.params.id]
        );
        if (result.changes === 0) return res.status(404).json({ error: "Task de plantilla no encontrada" });
        res.json({ id: Number(req.params.id), title, description });
    } catch (err) {
        res.status(500).json({ error: (err as Error).message });
    }
}

export async function deleteTemplateTask(req: Request, res: Response) {
    try {
        await run(
            "DELETE FROM template_connection WHERE from_task = ? OR to_task = ?",
            [req.params.id, req.params.id]
        );
        const result = await run("DELETE FROM template_task WHERE id = ?", [req.params.id]);
        if (result.changes === 0) return res.status(404).json({ error: "Task de plantilla no encontrada" });
        res.status(204).send();
    } catch (err) {
        res.status(500).json({ error: (err as Error).message });
    }
}