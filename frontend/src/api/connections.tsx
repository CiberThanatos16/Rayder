// #### AQUI SE OBTIENE LA CONEXION ENTRE LAS CARDS DESDE LA BASE DE DATOS

import { API_URL } from "./config";
// const API_URL = "http://localhost:3000/api";

export interface Connection {
    id: number;
    id_project: number;
    from_task: number;
    to_task: number;
}

export async function getConnectionsByProject(idProject: string): Promise<Connection[]> {
    const res = await fetch(`${API_URL}/connections?id_project=${idProject}`);
    if (!res.ok) throw new Error("Error al obtener conexiones");
    return res.json();
}

export async function createConnection(idProject: string, fromTask: number, toTask: number): Promise<Connection> {
    const res = await fetch(`${API_URL}/connections`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id_project: idProject, from_task: fromTask, to_task: toTask }),
    });
    if (!res.ok) throw new Error("Error al crear conexión");
    return res.json();
}
