import { useState, useEffect } from "react";
import type { TemplateTask } from "../../api/templateTasks";
import Modal from "../Modal";

interface StepDetailModalProps {
    step: TemplateTask | null;
    onClose: () => void;
    onSave: (title: string, description: string) => Promise<void>;
}

export const TaskDetailModal = ({ step, onClose, onSave }: StepDetailModalProps) => {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (step) {
            setTitle(step.title);
            setDescription(step.description);
            setError(null);
        }
    }, [step]);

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

    return (
        <Modal isOpen={!!step} onClose={onClose} size="full">
            <form onSubmit={handleSubmit} className="w-full mx-auto flex flex-col gap-5 overflow-hidden">
                <div className="flex gap-5 items-center">

                    <button type="submit" disabled={saving} className="bg-slate-900 hover:bg-slate-700 rounded-md py-2 px-2 text-[12px] disabled:opacity-50">
                        {saving ? "Guardando..." : "Guardar"}
                    </button>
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

                <hr className="text-slate-600" />

                <textarea
                    className="w-full min-h-[500px] text-[12px] focus:outline-none focus:ring-0"
                    placeholder="Write in this << space >>."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                />

            </form>
        </Modal>
    );
};