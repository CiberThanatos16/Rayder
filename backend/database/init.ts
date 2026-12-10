import { run } from "./db";

const statements: string[] = [
    // ============ PLANTILLA ============
    `CREATE TABLE IF NOT EXISTS template(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT,
        description TEXT,
        view_x INTEGER DEFAULT 0,
        view_y INTEGER DEFAULT 0,
        view_scale REAL DEFAULT 1
    )`,

    // ============ TAREA DE PLANTILLA ============
    `CREATE TABLE IF NOT EXISTS template_task(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        id_template INTEGER,
        title TEXT,
        description TEXT,
        pos_x INTEGER DEFAULT 0,
        pos_y INTEGER DEFAULT 0,
        FOREIGN KEY(id_template) REFERENCES template(id)
    )`,

    // ============ CONEXIÓN ENTRE TAREAS DE PLANTILLA ============
    `CREATE TABLE IF NOT EXISTS template_connection(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        id_template INTEGER,
        from_task INTEGER,
        to_task INTEGER,
        FOREIGN KEY(id_template) REFERENCES template(id),
        FOREIGN KEY(from_task) REFERENCES template_task(id),
        FOREIGN KEY(to_task) REFERENCES template_task(id)
    )`,

    // ============ PROYECTO ============
    `CREATE TABLE IF NOT EXISTS project(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT,
        description TEXT,
        id_template INTEGER,
        view_x INTEGER DEFAULT 0,
        view_y INTEGER DEFAULT 0,
        view_scale REAL DEFAULT 1,
        FOREIGN KEY(id_template) REFERENCES template(id)
    )`,

    // ============ TAREA ============
    `CREATE TABLE IF NOT EXISTS task(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        id_project INTEGER,
        title TEXT,
        description TEXT,
        completed BOOLEAN DEFAULT 0,
        pos_x INTEGER DEFAULT 0,
        pos_y INTEGER DEFAULT 0,
        FOREIGN KEY(id_project) REFERENCES project(id)
    )`,

    // ============ CONEXIÓN ENTRE TAREAS ============
    `CREATE TABLE IF NOT EXISTS connection(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        id_project INTEGER,
        from_task INTEGER,
        to_task INTEGER,
        FOREIGN KEY(id_project) REFERENCES project(id),
        FOREIGN KEY(from_task) REFERENCES task(id),
        FOREIGN KEY(to_task) REFERENCES task(id)
    )`,

    // ============ IMÁGENES ============
    `CREATE TABLE IF NOT EXISTS port_project(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        id_project INTEGER,
        img_port TEXT,
        FOREIGN KEY (id_project) REFERENCES project(id) ON DELETE CASCADE
    )`,

    `CREATE TABLE IF NOT EXISTS img_task(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        id_task INTEGER,
        img_task TEXT,
        FOREIGN KEY (id_task) REFERENCES task(id) ON DELETE CASCADE
    )`,

    `CREATE TABLE IF NOT EXISTS img_template(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        id_template INTEGER,
        img_template TEXT,
        FOREIGN KEY (id_template) REFERENCES template(id) ON DELETE CASCADE
    )`,
];

export async function initDb(): Promise<void> {
    // Se ejecutan en orden: template va antes que project por la FK
    for (const sql of statements) {
        await run(sql);
    }
    console.log("Tablas listas");
}