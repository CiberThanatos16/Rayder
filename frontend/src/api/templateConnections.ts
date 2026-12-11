import { API_URL } from "./config";
//const API_URL = "http://localhost:3000/api";

export interface TemplateConnection {
    id: number;
    id_template: number;
    from_task: number;
    to_task: number;
}

export async function getTemplateConnections(idTemplate: string): Promise<TemplateConnection[]> {
    const res = await fetch(`${API_URL}/template-connections?id_template=${idTemplate}`);
    if (!res.ok) throw new Error("Error al obtener conexiones de plantilla");
    return res.json();
}

export async function createTemplateConnection(idTemplate: string, fromTask: number, toTask: number): Promise<TemplateConnection> {
    const res = await fetch(`${API_URL}/template-connections`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id_template: idTemplate, from_task: fromTask, to_task: toTask }),
    });
    if (!res.ok) throw new Error("Error al crear conexión de plantilla");
    return res.json();
}