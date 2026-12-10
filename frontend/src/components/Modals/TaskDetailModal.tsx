import { useState, useEffect } from "react";
import type { Task } from "../../api/tasks";
import { Image, Save, Trash } from "lucide-react";
import Modal from "../Modal";
import { uploadImage, getImage, getImageUrl } from "../../api/images";

interface TaskDetailModalProps {
    task: Task | null;
    onClose: () => void;
    onSave: (title: string, description: string, completed: boolean) => void;
}

export const TaskDetailModal = ({ task, onClose, onSave }: TaskDetailModalProps) => {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [completed, setCompleted] = useState(false);
    const [imageUrl, setImageUrl] = useState<string | null>(null);

    useEffect(() => {
        if (task) {
            setTitle(task.title);
            setDescription(task.description);
            setCompleted(!!task.completed);

            // Carga la imagen existente de la tarea
            getImage("task", task.id)
                .then((img) => setImageUrl(img ? getImageUrl(img.filename) : null))
                .catch((err) => console.error(err));
        } else {
            // Limpia la imagen cuando se cierra el modal
            setImageUrl(null);
        }
    }, [task]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(title, description, completed);
    };

    const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !task) return;
        try {
            const result = await uploadImage("task", task.id, file);
            setImageUrl(getImageUrl(result.filename));
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <Modal isOpen={!!task} onClose={onClose} size="full">
            <form onSubmit={handleSubmit} className="w-full mx-auto flex flex-col gap-5">
                <nav className="flex gap-5 items-center">

                    <button type="submit" className="bg-slate-900 hover:bg-slate-700 rounded-md py-2 px-2 text-[12px] flex items-center gap-1">
                        <Save className="w-4 h-4" />Guardar
                    </button>

                    <label className="text-slate-400 hover:text-slate-200 text-[12px] cursor-pointer hover:border-b px-2 transition-colors flex items-center gap-1">
                        <Image className="w-4" />Agregar Imagen
                        <input type="file" accept="image/*,.gif" className="hidden" onChange={handleImageChange} />
                    </label>

                    <label className="flex items-center gap-2 text-[12px]">
                        <input
                            type="checkbox"
                            checked={completed}
                            onChange={(e) => setCompleted(e.target.checked)}
                        />
                        Completado
                    </label>

                    <button
                        className="text-[12px] text-slate-400 hover:text-slate-600 cursor-pointer flex gap-1 items-center"
                        //onClick={() => setOpenTemplateModal(true)}
                        >
                        <Trash className="w-4" /> Eliminar tarea
                    </button>
                </nav>

                <div className="lg:flex w-full lg:flex-row flex flex-col-reverse">
                    <div className="lg:w-[70%] w-full  mx-auto flex flex-col gap-2 overflow-hidden p-2 ">
                        <input
                            className="w-full text-[20px] font-bold focus:outline-none focus:ring-0"
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Write the title"
                            required
                        />

                        <hr className="text-slate-600" />

                        <textarea
                            className="w-full min-h-[500px] text-[12px] focus:outline-none focus:ring-0 "
                            placeholder="Write in this << space >>."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />
                    </div>

                    <div className="lg:w-[30%] mx-auto flex flex-col gap-5 overflow-hidden p-2 lg:border-l border-l-slate-700">
                        {imageUrl && (
                            <div className="w-full lg:h-48 h-24 rounded-lg flex items-center justify-center">
                                <img src={imageUrl} alt="Imagen de la tarea" className=" object-cover h-full " />
                            </div>
                        )}
                    </div>
                </div>
            </form>
        </Modal>
    );
};