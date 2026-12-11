import { API_URL } from "./config";
//const API_URL = "http://localhost:3000/api";

export interface Task {
    id: number;
    id_project: number;
    title: string;
    description: string;
    completed: number;
    pos_x: number;
    pos_y: number;
}

//==================== REERENCIA A OBTENER DETOS DE LAS TAREAS EN LAS CARDS
export async function getTasksByProject(idProject: string): Promise<Task[]> {
    const res = await fetch(`${API_URL}/tasks?id_project=${idProject}`);
    if (!res.ok) throw new Error("Error al obtener tareas");
    return res.json();
}

//=================== REFERENCIA A LA CREACION DE LAS CARDS DE LAS TAREAS
export async function createTask(idProject: string, title: string, description: string): Promise<Task> {
    const res = await fetch(`${API_URL}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id_project: idProject, title, description }),
    });
    if (!res.ok) throw new Error("Error al crear tarea");
    return res.json();
}

//========== REFERENCIA A LA POSICION DE LAS CARDS =====================
export async function updateTaskPosition(taskId: number, pos_x: number, pos_y: number): Promise<void> {
    const res = await fetch(`${API_URL}/tasks/${taskId}/position`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pos_x, pos_y }),
    });
    if (!res.ok) throw new Error("Error al actualizar posición");
}

// ========= REFERENCIA A ACTUALIZAR EL CHECKBOX DE LA TAREA ===============
export async function updateTaskCompleted(taskId: number, completed: boolean): Promise<void> {
    const res = await fetch(`${API_URL}/tasks/${taskId}/completed`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed }),
    });
    if (!res.ok) throw new Error("Error al actualizar estado");
}

// =========== ACTUALIZAR DATOS DE LA TAREA ===================
export async function updateTask(taskId: number, title: string, description: string, completed: boolean): Promise<Task> {
    const res = await fetch(`${API_URL}/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, completed }),
    });
    if (!res.ok) throw new Error("Error al actualizar tarea");
    return res.json();
}

export async function deleteTask(taskId: number): Promise<void> {
    const res = await fetch(`${API_URL}/tasks/${taskId}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Error al eliminar tarea");
}