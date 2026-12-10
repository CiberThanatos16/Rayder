import { Request, Response } from "express";
import { run, get, all } from "../database/db";
import { Project } from "../types/models";

export async function getProjects(req: Request, res: Response) {
    try {
        const projects = await all<Project>("SELECT * FROM project");
        res.json(projects);
    } catch (err) {
        res.status(500).json({ error: (err as Error).message });
    }
}

export async function getProjectById(req: Request, res: Response) {
    try {
        const project = await get<Project>("SELECT * FROM project WHERE id = ?", [req.params.id]);
        if (!project) return res.status(404).json({ error: "Proyecto no encontrado" });
        res.json(project);
    } catch (err) {
        res.status(500).json({ error: (err as Error).message });
    }
}

//===========OBTENER PROYECTOS SIN PLANTILLAS===============
export async function getProjectsWithoutTemplate(req: Request, res: Response) {
    try {
        const projects = await all<{ id: number; title: string; description: string }>(
            "SELECT id, title, description FROM project WHERE id_template IS NULL"
        );
        res.json(projects);
    } catch (err) {
        res.status(500).json({ error: (err as Error).message });
    }
}

export async function createProject(req: Request, res: Response) {
    try {
        const { title, description } = req.body;
        const result = await run(
            "INSERT INTO project (title, description, id_template) VALUES (?, ?, NULL)",
            [title, description]
        );
        res.status(201).json({ id: result.lastID, title, description, id_template: null });
    } catch (err) {
        res.status(500).json({ error: (err as Error).message });
    }
}

export async function updateProject(req: Request, res: Response) {
    try {
        const { title, description } = req.body;
        const result = await run(
            "UPDATE project SET title = ?, description = ? WHERE id = ?",
            [title, description, req.params.id]
        );
        if (result.changes === 0) return res.status(404).json({ error: "Proyecto no encontrado" });
        res.json({ id: Number(req.params.id), title, description });
    } catch (err) {
        res.status(500).json({ error: (err as Error).message });
    }
}

//============== ENDPOINT PARA ACTUALIZAR LA VISTA ====================
export async function updateProjectView(req: Request, res: Response) {
    try {
        const { view_x, view_y, view_scale } = req.body;
        const result = await run(
            "UPDATE project SET view_x = ?, view_y = ?, view_scale = ? WHERE id = ?",
            [view_x, view_y, view_scale, req.params.id]
        );
        if (result.changes === 0) return res.status(404).json({ error: "Proyecto no encontrado" });
        res.json({ id: Number(req.params.id), view_x, view_y, view_scale });
    } catch (err) {
        res.status(500).json({ error: (err as Error).message });
    }
}

export async function deleteProject(req: Request, res: Response) {
    try {
        const result = await run("DELETE FROM project WHERE id = ?", [req.params.id]);
        if (result.changes === 0) return res.status(404).json({ error: "Proyecto no encontrado" });
        res.status(204).send();
    } catch (err) {
        res.status(500).json({ error: (err as Error).message });
    }
}