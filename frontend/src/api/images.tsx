
import { API_URL, BASE_URL } from "./config";
//const API_URL = "http://localhost:3000/api";

export interface ImageResponse {
    filename: string;
    url: string;
}

type ImageEntity = "project" | "task" | "template";

export async function uploadImage(entity: ImageEntity, id: number | string, file: File): Promise<ImageResponse> {
    const formData = new FormData();
    formData.append("image", file);

    const res = await fetch(`${API_URL}/images/${entity}/${id}`, {
        method: "POST",
        body: formData,
        // No pongas Content-Type manualmente: el navegador arma el boundary de multipart/form-data solo
    });
    if (!res.ok) throw new Error("Error al subir imagen");
    return res.json();
}

export async function getImage(entity: ImageEntity, id: number | string): Promise<ImageResponse | null> {
    const res = await fetch(`${API_URL}/images/${entity}/${id}`);
    if (res.status === 404) return null;
    if (!res.ok) throw new Error("Error al obtener imagen");
    return res.json();
}

export async function deleteImage(entity: ImageEntity, id: number | string): Promise<void> {
    const res = await fetch(`${API_URL}/images/${entity}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Error al eliminar imagen");
}

export function getImageUrl(filename: string): string {
    return `${BASE_URL}/uploads/${filename}`;
}