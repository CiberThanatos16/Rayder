//============== PROYECTO ============
export interface Project {
    id: number;
    title: string;
    description: string;
}

//=============== TAREA =============
export interface Task {
    id: number;
    id_project: number;
    title: string;
    description: string;
    completed: number; // 0 o 1, así lo devuelve sqlite3
    pos_x: number;
    pos_y: number;
}

//============== PLANTILLA ============
export interface Template {
    id: number;
    title: string;
    description: string;
}

//============== TAREA DE PLANTILLA
export interface TemplateTask {
    id: number;
    id_template: number;
    title: string;
    description: string;
    pos_x: number;
    pos_y: number;
}

//============ CONEXION DE TAREA DE PLANTILLA
export interface TemplateConnection {
    id: number;
    id_template: number;
    from_task: number;
    to_task: number;
}

//============= ACTUALIZAR INTERFAZ DEL PROYECTO
export interface Project {
    id: number;
    title: string;
    description: string;
    id_template: number | null;
    view_x: number;
    view_y: number;
    view_scale: number;
}

//============= ACTUALIZAR INTERFAZ DEL TEMPLATE
export interface Template {
    id: number;
    title: string;
    description: string;
    view_x: number;
    view_y: number;
    view_scale: number;
}