import { Request, Response } from "express";
import { run, all } from "../database/db";

export interface Connection {
    id: number;
    id_project: number;
    from_task: number;
    to_task: number;
}

export async function getConnectionsByProject(req: Request, res: Response) {
    try {
        const { id_project } = req.query;
        const connections = await all<Connection>(
            "SELECT * FROM connection WHERE id_project = ?",
            [id_project]
        );
        res.json(connections);
    } catch (err) {
        res.status(500).json({ error: (err as Error).message });
    }
}

export async function createConnection(req: Request, res: Response) {
    try {
        const { id_project, from_task, to_task } = req.body;
        const result = await run(
            "INSERT INTO connection (id_project, from_task, to_task) VALUES (?, ?, ?)",
            [id_project, from_task, to_task]
        );
        res.status(201).json({ id: result.lastID, id_project, from_task, to_task });
    } catch (err) {
        res.status(500).json({ error: (err as Error).message });
    }
}

export async function deleteConnection(req: Request, res: Response) {
    try {
        const result = await run("DELETE FROM connection WHERE id = ?", [req.params.id]);
        if (result.changes === 0) return res.status(404).json({ error: "Conexión no encontrada" });
        res.status(204).send();
    } catch (err) {
        res.status(500).json({ error: (err as Error).message });
    }
}