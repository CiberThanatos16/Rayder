import { useState, useEffect } from "react";
import type { Template } from "../../api/templates";
import { uploadImage, getImage, getImageUrl, deleteImage } from "../../api/images";
import { Save, Image, ImageOff } from "lucide-react";
import Modal from "../Modal";

interface TemplateDetailModalProps {
    template: Template | null;
    onClose: () => void;
    onSave: (title: string, description: string) => Promise<void>;
}

export const TemplateDetailModal = ({ template, onClose, onSave }: TemplateDetailModalProps) => {

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (template) {
            setTitle(template.title);
            setDescription(template.description);
            setError(null);

            getImage("template", template.id)
                .then((img) => setImageUrl(img ? getImageUrl(img.filename) : null))
                .catch((err) => console.error(err));
        }
    }, [template]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError(null);
        try {
            await onSave(title, description);
        } catch (err) {
            setError(err instanceof Error ? err.message : "No se pudieron guardar los cambios.");
        } finally {
            setSaving(false);
        }
    };

    const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !template) return;
        try {
            const result = await uploadImage("template", template.id, file);
            setImageUrl(getImageUrl(result.filename));
        } catch (err) {
            console.error(err);
        }
    };

    const handleDeleteImage = async () => {
        if (!template || !imageUrl) return;
        try {
            await deleteImage("template", template.id);
            setImageUrl(null);
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <Modal isOpen={!!template} onClose={onClose} size="full">
            <form onSubmit={handleSubmit} className="w-full mx-auto flex flex-col gap-5 overflow-hidden">
                {imageUrl && (
                    <img src={imageUrl} alt="Portada" className="w-full h-28 object-cover rounded-lg" />
                )}
                <div className="flex gap-5">

                    <button type="submit" disabled={saving} className="bg-slate-900 hover:bg-slate-700 rounded-md py-2 px-2 text-[12px] flex items-center gap-1 disabled:opacity-50">
                        <Save className="w-4 h-4" />{saving ? "Guardando..." : "Guardar"}
                    </button>

                    <label className="text-slate-400 hover:text-slate-200 text-[12px] cursor-pointer hover:border-b px-2 transition-colors flex items-center gap-1">
                        <Image className="w-4" />Agregar Portada
                        <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                    </label>
                    <label className="text-slate-400 hover:text-slate-200 text-[12px] cursor-pointer hover:border-b px-2 transition-colors flex items-center gap-1"
                        onClick={handleDeleteImage}>
                        <ImageOff className="w-4" /> Eliminar Portada
                    </label>

                </div>

                {error && <p role="alert" className="text-sm text-red-400">{error}</p>}

                <input
                    className="w-full text-[20px] font-bold focus:outline-none focus:ring-0"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Write the title"
                    required
                />

                <hr className="bg-slate-600" />

                <textarea
                    className="w-full min-h-[500px] text-[12px] focus:outline-none focus:ring-0"
                    placeholder="Write in this << space >>."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                />

            </form>
        </Modal>
    )
}