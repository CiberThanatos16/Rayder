import { API_URL } from "./config";
//const API_URL = "http://localhost:3000/api";

export interface Template {
    id: number;
    title: string;
    description: string;
    view_x: number;
    view_y: number;
    view_scale: number;
}

export interface ProjectSummary {
    id: number;
    title: string;
    description: string;
}

export interface TemplateDetail extends Template {
    tasks: { id: number; title: string; description: string; pos_x: number; pos_y: number }[];
    connections: { id: number; from_task: number; to_task: number }[];
}

export async function getTemplates(): Promise<Template[]> {
    const res = await fetch(`${API_URL}/templates`);
    if (!res.ok) throw new Error("Error al obtener plantillas");
    return res.json();
}

export async function getProjectsByTemplate(idTemplate: number): Promise<ProjectSummary[]> {
    const res = await fetch(`${API_URL}/templates/${idTemplate}/projects`);
    if (!res.ok) throw new Error("Error al obtener proyectos de la plantilla");
    return res.json();
}

export async function createTemplateFromProject(title: string, description: string, idProject: string): Promise<Template> {
    const res = await fetch(`${API_URL}/templates`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, id_project: idProject }),
    });
    if (!res.ok) throw new Error("Error al crear plantilla");
    return res.json();
}

export async function updateTemplate(id: string, title: string, description: string): Promise<void> {
    const res = await fetch(`${API_URL}/templates/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description }),
    });
    if (!res.ok) throw new Error("Error al actualizar plantilla");
}

export async function createTemplateFromScratch(title: string, description: string): Promise<Template> {
    const res = await fetch(`${API_URL}/templates`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description }),
    });
    if (!res.ok) throw new Error("Error al crear plantilla");
    return res.json();
}

//==============ACTUALIZA TEMPLATE POR ID
export async function getTemplateById(id: string): Promise<Template> {
    const res = await fetch(`${API_URL}/templates/${id}`);
    if (!res.ok) throw new Error("Error al obtener plantilla");
    return res.json();
}

//==============ACTUALIZA VISTA DE LA PLANTILLA
export async function updateTemplateView(templateId: string, view_x: number, view_y: number, view_scale: number): Promise<void> {
    const res = await fetch(`${API_URL}/templates/${templateId}/view`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ view_x, view_y, view_scale }),
    });
    if (!res.ok) throw new Error("Error al actualizar vista del proyecto");
}