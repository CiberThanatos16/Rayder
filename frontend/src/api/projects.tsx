import { API_URL } from "./config";
//const API_URL = "http://localhost:3000/api";

export interface Project {
    id: number;
    title: string;
    description: string;
    id_template: number | null;
    view_x: number;
    view_y: number;
    view_scale: number;
}



export async function getProjects(): Promise<Project[]> {
    const res = await fetch(`${API_URL}/projects`);
    if (!res.ok) throw new Error("Error al obtener proyectos");
    return res.json();
}

export async function getProjectById(id: string): Promise<Project> {
    const res = await fetch(`${API_URL}/projects/${id}`);
    if (!res.ok) throw new Error("Proyecto no encontrado");
    return res.json();
}

export async function getProjectsWithoutTemplate(): Promise<Project[]> {
    const res = await fetch(`${API_URL}/projects/without-template`);
    if (!res.ok) throw new Error("Error al obtener proyectos sin plantilla");
    return res.json();
}

export async function createProject(title: string, description: string): Promise<Project> {
    const res = await fetch(`${API_URL}/projects`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description }),
    });
    if (!res.ok) throw new Error("Error al crear proyecto");
    return res.json();
}

//=========== ACTUALIZAR DATOS DEL PROYECTO ======================

export async function updateProject(id: string, title: string, description: string): Promise<Project> {
    const res = await fetch(`${API_URL}/projects/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description }),
    });
    if (!res.ok) throw new Error("Error al actualizar proyecto");
    return res.json();
}

//============ CREAR DESDE PLANTILLA =============
export async function createProjectFromTemplate(title: string, description: string, idTemplate: number): Promise<Project> {
    const res = await fetch(`${API_URL}/projects/from-template`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, id_template: idTemplate }),
    });
    if (!res.ok) throw new Error("Error al crear proyecto desde plantilla");
    return res.json();
}


//==============ACTUALIZA VISTA DEL PROYECTO
export async function updateProjectView(projectId: string, view_x: number, view_y: number, view_scale: number): Promise<void> {
    const res = await fetch(`${API_URL}/projects/${projectId}/view`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ view_x, view_y, view_scale }),
    });
    if (!res.ok) throw new Error("Error al actualizar vista del proyecto");
}