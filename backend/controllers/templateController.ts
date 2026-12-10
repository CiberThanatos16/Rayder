import { Request, Response } from "express";
import { run, get, all } from "../database/db";
import { Template, TemplateTask, TemplateConnection } from "../types/models";

export async function getTemplates(req: Request, res: Response) {
    try {
        const templates = await all<Template>("SELECT * FROM template");
        res.json(templates);
    } catch (err) {
        res.status(500).json({ error: (err as Error).message });
    }
}

//=================Actualizar titulo y descripcion de la plantilla================
export async function updateTemplate(req: Request, res: Response) {
    try {
        const { title, description } = req.body;
        const result = await run(
            "UPDATE template SET title = ?, description = ? WHERE id = ?",
            [title, description, req.params.id]
        );
        if (result.changes === 0) return res.status(404).json({ error: "Plantilla no encontrada" });
        res.json({ id: Number(req.params.id), title, description });
    } catch (err) {
        res.status(500).json({ error: (err as Error).message });
    }
}

//==============OBTENER TEMPLATE POR ID
export async function getTemplateById(req: Request, res: Response) {
    try {
        const template = await get<Template>("SELECT * FROM template WHERE id = ?", [req.params.id]);
        if (!template) return res.status(404).json({ error: "Plantilla no encontrada" });
        res.json(template);
    } catch (err) {
        res.status(500).json({ error: (err as Error).message });
    }
}

//=========OBTENER PROYECTOS POR PLANTILLAS
export async function getProjectsByTemplate(req: Request, res: Response) {
    try {
        const projects = await all<{ id: number; title: string; description: string }>(
            "SELECT id, title, description FROM project WHERE id_template = ?",
            [req.params.id]
        );
        res.json(projects);
    } catch (err) {
        res.status(500).json({ error: (err as Error).message });
    }
}



//==========OBTENER DETALLES DE LA PLANTILLA=============
export async function getTemplateDetail(req: Request, res: Response) {
    try {
        const template = await get<Template>("SELECT * FROM template WHERE id = ?", [req.params.id]);
        if (!template) return res.status(404).json({ error: "Plantilla no encontrada" });

        const tasks = await all<TemplateTask>(
            "SELECT * FROM template_task WHERE id_template = ?",
            [req.params.id]
        );
        const connections = await all<TemplateConnection>(
            "SELECT * FROM template_connection WHERE id_template = ?",
            [req.params.id]
        );

        res.json({ ...template, tasks, connections });
    } catch (err) {
        res.status(500).json({ error: (err as Error).message });
    }
}

// Crea una plantilla vacía (para armarla desde cero) o a partir de un proyecto existente
export async function createTemplate(req: Request, res: Response) {
    try {
        const { title, description, id_project } = req.body;

        const templateResult = await run(
            "INSERT INTO template (title, description) VALUES (?, ?)",
            [title, description]
        );
        const templateId = templateResult.lastID;

        // Si viene de un proyecto existente, clona sus tasks y conexiones
        if (id_project) {
            const projectTasks = await all<{ id: number; title: string; description: string; pos_x: number; pos_y: number }>(
                "SELECT id, title, description, pos_x, pos_y FROM task WHERE id_project = ?",
                [id_project]
            );

            // Mapa de id de task real -> id de template_task nuevo
            const idMap: Record<number, number> = {};

            for (const task of projectTasks) {
                const taskResult = await run(
                    "INSERT INTO template_task (id_template, title, description, pos_x, pos_y) VALUES (?, ?, ?, ?, ?)",
                    [templateId, task.title, task.description, task.pos_x, task.pos_y]
                );
                idMap[task.id] = taskResult.lastID;
            }

            const projectConnections = await all<{ from_task: number; to_task: number }>(
                "SELECT from_task, to_task FROM connection WHERE id_project = ?",
                [id_project]
            );

            for (const conn of projectConnections) {
                await run(
                    "INSERT INTO template_connection (id_template, from_task, to_task) VALUES (?, ?, ?)",
                    [templateId, idMap[conn.from_task], idMap[conn.to_task]]
                );
            }
        }

        res.status(201).json({ id: templateId, title, description });
    } catch (err) {
        res.status(500).json({ error: (err as Error).message });
    }
}

//=========ELIMINAR PLANTILLAS====================
export async function deleteTemplate(req: Request, res: Response) {
    try {
        const result = await run("DELETE FROM template WHERE id = ?", [req.params.id]);
        if (result.changes === 0) return res.status(404).json({ error: "Plantilla no encontrada" });
        res.status(204).send();
    } catch (err) {
        res.status(500).json({ error: (err as Error).message });
    }
}

//===== Crea un proyecto nuevo a partir de una plantilla, clonando sus tasks/conexiones
export async function applyTemplateToNewProject(req: Request, res: Response) {
    try {
        const { title, description, id_template } = req.body;

        const projectResult = await run(
            "INSERT INTO project (title, description, id_template) VALUES (?, ?, ?)",
            [title, description, id_template]
        );
        const projectId = projectResult.lastID;

        const templateTasks = await all<TemplateTask>(
            "SELECT * FROM template_task WHERE id_template = ?",
            [id_template]
        );

        const idMap: Record<number, number> = {};

        for (const task of templateTasks) {
            const taskResult = await run(
                "INSERT INTO task (id_project, title, description, completed, pos_x, pos_y) VALUES (?, ?, ?, 0, ?, ?)",
                [projectId, task.title, task.description, task.pos_x, task.pos_y]
            );
            idMap[task.id] = taskResult.lastID;
        }

        const templateConnections = await all<TemplateConnection>(
            "SELECT * FROM template_connection WHERE id_template = ?",
            [id_template]
        );

        for (const conn of templateConnections) {
            await run(
                "INSERT INTO connection (id_project, from_task, to_task) VALUES (?, ?, ?)",
                [projectId, idMap[conn.from_task], idMap[conn.to_task]]
            );
        }

        res.status(201).json({ id: projectId, title, description, id_template });
    } catch (err) {
        res.status(500).json({ error: (err as Error).message });
    }


}

//============== ENDPOINT PARA ACTUALIZAR LA VISTA ====================
export async function updateTemplatetView(req: Request, res: Response) {
    try {
        const { view_x, view_y, view_scale } = req.body;
        const result = await run(
            "UPDATE template SET view_x = ?, view_y = ?, view_scale = ? WHERE id = ?",
            [view_x, view_y, view_scale, req.params.id]
        );
        if (result.changes === 0) return res.status(404).json({ error: "Plantilla no encontrada" });
        res.json({ id: Number(req.params.id), view_x, view_y, view_scale });
    } catch (err) {
        res.status(500).json({ error: (err as Error).message });
    }
}