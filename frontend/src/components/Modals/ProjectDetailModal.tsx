import { useState, useEffect } from "react";
import type { Project } from "../../api/projects";
import { uploadImage, getImage, getImageUrl } from "../../api/images";
import { Save, Image, ImageOff } from "lucide-react";
import Modal from "../Modal";

interface ProjectDetailModalProps {
    project: Project | null;
    onClose: () => void;
    onSave: (title: string, description: string) => Promise<void>;
}

export const ProjectDetailModal = ({ project, onClose, onSave }: ProjectDetailModalProps) => {

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [imageUrl, setImageUrl] = useState<string | null>(null);

    useEffect(() => {
        if (project) {
            setTitle(project.title);
            setDescription(project.description);

            getImage("project", project.id)
                .then((img) => setImageUrl(img ? getImageUrl(img.filename) : null))
                .catch((err) => console.error(err));
        }
    }, [project]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await onSave(title, description);
        } catch (err) {
            console.error(err);
        }
    };

    const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !project) return;
        try {
            const result = await uploadImage("project", project.id, file);
            setImageUrl(getImageUrl(result.filename));
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <Modal isOpen={!!project} onClose={onClose} size="full">
            <form onSubmit={handleSubmit} className="w-full mx-auto flex flex-col gap-5 overflow-hidden">
                {imageUrl && (
                    <img src={imageUrl} alt="Portada" className="w-full h-28 object-cover rounded-lg" />
                )}
                <div className="flex gap-5">

                    <button type="submit" className="bg-slate-900 hover:bg-slate-700 rounded-md py-2 px-2 text-[12px] flex items-center gap-1">
                        <Save className="w-4 h-4" />Guardar
                    </button>

                    <label className="text-slate-400 hover:text-slate-200 text-[12px] cursor-pointer hover:border-b px-2 transition-colors flex items-center gap-1">
                        <Image className="w-4" />Agregar Imagen
                        <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                    </label>
                    <label className="text-slate-400 hover:text-slate-200 text-[12px] cursor-pointer hover:border-b px-2 transition-colors flex items-center gap-1">
                        <ImageOff className="w-4" /> Eliminar Imagen
                    </label>

                </div>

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