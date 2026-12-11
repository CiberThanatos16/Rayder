import { API_URL } from "./config";
//const API_URL = "http://localhost:3000/api";

export interface TemplateTask {
    id: number;
    id_template: number;
    title: string;
    description: string;
    pos_x: number;
    pos_y: number;
}

export async function getTemplateTasks(idTemplate: string): Promise<TemplateTask[]> {
    const res = await fetch(`${API_URL}/template-tasks?id_template=${idTemplate}`);
    if (!res.ok) throw new Error("Error al obtener tasks de plantilla");
    return res.json();
}

export async function createTemplateTask(idTemplate: string, title: string, description: string): Promise<TemplateTask> {
    const res = await fetch(`${API_URL}/template-tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id_template: idTemplate, title, description }),
    });
    if (!res.ok) throw new Error("Error al crear task de plantilla");
    return res.json();
}

export async function updateTemplateTask(taskId: number, title: string, description: string): Promise<void> {
    const res = await fetch(`${API_URL}/template-tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description }),
    });
    if (!res.ok) throw new Error("Error al actualizar step");
}

export async function updateTemplateTaskPosition(taskId: number, pos_x: number, pos_y: number): Promise<void> {
    const res = await fetch(`${API_URL}/template-tasks/${taskId}/position`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pos_x, pos_y }),
    });
    if (!res.ok) throw new Error("Error al actualizar posición");
}

export async function deleteTemplateTask(taskId: number): Promise<void> {
    const res = await fetch(`${API_URL}/template-tasks/${taskId}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Error al eliminar step de plantilla");
}