import { Request, Response } from "express";
import { run, all } from "../database/db";
import { TemplateConnection } from "../types/models";

export async function getTemplateConnections(req: Request, res: Response) {
    try {
        const { id_template } = req.query;
        const connections = await all<TemplateConnection>(
            "SELECT * FROM template_connection WHERE id_template = ?",
            [id_template]
        );
        res.json(connections);
    } catch (err) {
        res.status(500).json({ error: (err as Error).message });
    }
}

export async function createTemplateConnection(req: Request, res: Response) {
    try {
        const { id_template, from_task, to_task } = req.body;
        const result = await run(
            "INSERT INTO template_connection (id_template, from_task, to_task) VALUES (?, ?, ?)",
            [id_template, from_task, to_task]
        );
        res.status(201).json({ id: result.lastID, id_template, from_task, to_task });
    } catch (err) {
        res.status(500).json({ error: (err as Error).message });
    }
}