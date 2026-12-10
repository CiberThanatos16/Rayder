import { Request, Response } from "express";
import { run, get, all } from "../database/db";
import fs from "fs";
import path from "path";

const uploadsPath = process.env.UPLOADS_PATH || path.join(__dirname, "..", "uploads");

interface ImageConfig {
    table: string;
    foreignKeyColumn: string; // ej: "id_project"
    imageColumn: string;      // ej: "img_port"
}

export function createImageHandlers(config: ImageConfig) {
    const { table, foreignKeyColumn, imageColumn } = config;

    const deleteImageForId = async (foreignId: string | number): Promise<boolean> => {
        const existing = await get<{ [key: string]: any }>(
            `SELECT * FROM ${table} WHERE ${foreignKeyColumn} = ?`,
            [foreignId]
        );
        if (!existing) return false;

        const filePath = path.join(uploadsPath, existing[imageColumn]);
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

        await run(`DELETE FROM ${table} WHERE ${foreignKeyColumn} = ?`, [foreignId]);
        return true;
    };

    const uploadImage = async (req: Request, res: Response) => {
        try {
            const foreignId = req.body[foreignKeyColumn] || req.params.id;
            if (!req.file) return res.status(400).json({ error: "No se subió ninguna imagen" });

            const filename = req.file.filename;

            // Si ya existe una imagen para este id, bórrala del disco y reemplaza el registro
            const existing = await get<{ id: number;[key: string]: any }>(
                `SELECT * FROM ${table} WHERE ${foreignKeyColumn} = ?`,
                [foreignId]
            );

            if (existing) {
                const oldPath = path.join(uploadsPath, existing[imageColumn]);
                if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);

                await run(
                    `UPDATE ${table} SET ${imageColumn} = ? WHERE ${foreignKeyColumn} = ?`,
                    [filename, foreignId]
                );
            } else {
                await run(
                    `INSERT INTO ${table} (${foreignKeyColumn}, ${imageColumn}) VALUES (?, ?)`,
                    [foreignId, filename]
                );
            }

            res.status(201).json({ filename, url: `/uploads/${filename}` });
        } catch (err) {
            res.status(500).json({ error: (err as Error).message });
        }
    };

    const getImage = async (req: Request, res: Response) => {
        try {
            const foreignId = req.params.id;
            const row = await get<{ [key: string]: any }>(
                `SELECT * FROM ${table} WHERE ${foreignKeyColumn} = ?`,
                [foreignId]
            );
            if (!row) return res.status(404).json({ error: "Sin imagen" });
            res.json({ filename: row[imageColumn], url: `/uploads/${row[imageColumn]}` });
        } catch (err) {
            res.status(500).json({ error: (err as Error).message });
        }
    };

    const deleteImage = async (req: Request, res: Response) => {
        try {
            const deleted = await deleteImageForId(String(req.params.id));
            if (!deleted) return res.status(404).json({ error: "Sin imagen" });
            res.status(204).send();
        } catch (err) {
            res.status(500).json({ error: (err as Error).message });
        }
    };

    return { uploadImage, getImage, deleteImage, deleteImageForId };
}