import { useState, useEffect, useCallback } from "react";
import { useParams } from "react-router";

import { getTemplateTasks, createTemplateTask, updateTemplateTask, updateTemplateTaskPosition, deleteTemplateTask } from "../api/templateTasks";
import { getTemplateConnections, createTemplateConnection } from "../api/templateConnections";
import type { TemplateConnection } from "../api/templateConnections";
import { getTemplateById, updateTemplate, updateTemplateView } from "../api/templates";
import type { Template } from "../api/templates";
import { getImage, getImageUrl } from "../api/images";

import { PlayingCards, NotepadText, Trash } from "lucide-react";

import { useCanvasZoom } from "../hooks/useCanvasZoom";

import type { TemplateTask } from "../api/templateTasks";

import { CardStep } from "./CardStep";
import { TaskDetailModal } from "./Modals/StepDetailModal";
import { TemplateDetailModal } from "./Modals/TemplateDetailModal";
import Modal from "./Modal";

interface StepPosition {
    x: number;
    y: number;
}

interface CanvasTransform {
    scale: number;
    x: number;
    y: number;
}

// ============ Componente externo: espera a que cargue la plantilla ============
export const TemplateEditor = () => {
    const { id } = useParams<{ id: string }>();
    const [template, setTemplate] = useState<Template | null>(null);

    useEffect(() => {
        if (!id) return;
        getTemplateById(id)
            .then(setTemplate)
            .catch((err) => console.error(err));
    }, [id]);

    if (!id) return null;

    if (!template) {
        return (
            <div className="w-full h-full flex items-center justify-center text-gray-500 text-sm">
                Cargando...
            </div>
        );
    }

    return (
        <TemplateCanvas
            id={id}
            template={template}
            onTemplateUpdate={(title, description) => {
                setTemplate((current) => current ? { ...current, title, description } : current);
            }}
            initialView={{ scale: template.view_scale, x: template.view_x, y: template.view_y }}
        />
    );
};

// ============ Componente interno: el canvas real ============
interface TemplateCanvasProps {
    id: string;
    template: Template;
    onTemplateUpdate: (title: string, description: string) => void;
    initialView: CanvasTransform;
}

const TemplateCanvas = ({ id, template, onTemplateUpdate, initialView }: TemplateCanvasProps) => {


    const handleTransformSettled = useCallback((t: CanvasTransform) => {
        updateTemplateView(id, t.x, t.y, t.scale).catch((err) => console.error(err));
    }, [id]);

    const { transform, containerRef, panning, handlePanStart, handlePanMove, handlePanEnd } = useCanvasZoom(
        initialView,
        handleTransformSettled
    );

    const [steps, setSteps] = useState<TemplateTask[]>([]);
    const [positions, setPositions] = useState<Record<number, StepPosition>>({});
    const [sizes, setSizes] = useState<Record<number, { width: number; height: number }>>({});
    const [connectingFrom, setConnectingFrom] = useState<number | null>(null);
    const [connections, setConnections] = useState<TemplateConnection[]>([]);
    const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(null);
    const [openModal, setOpenModal] = useState(false);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [selectedStep, setSelectedStep] = useState<TemplateTask | null>(null);
    const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
    const [coverUrl, setCoverUrl] = useState<string | null>(null);

    // Carga la portada del template
    useEffect(() => {
        getImage("template", id)
            .then((img) => setCoverUrl(img ? getImageUrl(img.filename) : null))
            .catch(() => setCoverUrl(null));
    }, [id]);

    useEffect(() => {
        getTemplateTasks(id)
            .then((data) => {
                setSteps(data);
                const initialPositions: Record<number, StepPosition> = {};
                data.forEach((step, index) => {
                    const hasSavedPosition = step.pos_x !== 0 || step.pos_y !== 0;
                    initialPositions[step.id] = hasSavedPosition
                        ? { x: step.pos_x, y: step.pos_y }
                        : { x: 40 + (index % 5) * 220, y: 40 + Math.floor(index / 5) * 160 };
                });
                setPositions(initialPositions);
            })
            .catch((err) => console.error(err));

        getTemplateConnections(id)
            .then(setConnections)
            .catch((err) => console.error(err));
    }, [id]);

    useEffect(() => {
        if (!panning) return;
        window.addEventListener("mousemove", handlePanMove);
        window.addEventListener("mouseup", handlePanEnd);
        return () => {
            window.removeEventListener("mousemove", handlePanMove);
            window.removeEventListener("mouseup", handlePanEnd);
        };
    }, [panning, handlePanMove, handlePanEnd]);

    useEffect(() => {
        if (connectingFrom === null) return;

        const handleMouseMove = (e: MouseEvent) => {
            setMousePos({ x: e.clientX, y: e.clientY });
        };

        const handleMouseUp = () => {
            setConnectingFrom(null);
            setMousePos(null);
        };

        window.addEventListener("mousemove", handleMouseMove);
        window.addEventListener("mouseup", handleMouseUp);
        return () => {
            window.removeEventListener("mousemove", handleMouseMove);
            window.removeEventListener("mouseup", handleMouseUp);
        };
    }, [connectingFrom]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const step = await createTemplateTask(id, title, description);
            setSteps((prev) => [...prev, step]);
            setPositions((prev) => ({ ...prev, [step.id]: { x: 40, y: 40 } }));
            setOpenModal(false);
            setTitle("");
            setDescription("");
        } catch (err) {
            console.error(err);
        }
    };

    const handleViewMore = (step: TemplateTask) => {
        setSelectedStep(step);
    };

    const handleDeleteStep = async (step: TemplateTask) => {
        if (!window.confirm(`¿Estás seguro de que quieres eliminar el step "${step.title}"?`)) return;
        try {
            await deleteTemplateTask(step.id);
            setSteps((prev) => prev.filter((item) => item.id !== step.id));
            setPositions((prev) => {
                const remaining = { ...prev };
                delete remaining[step.id];
                return remaining;
            });
            setConnections((prev) => prev.filter(
                (connection) => connection.from_task !== step.id && connection.to_task !== step.id
            ));
            if (selectedStep?.id === step.id) setSelectedStep(null);
        } catch (err) {
            console.error(err);
            window.alert("No se pudo eliminar el step. Inténtalo de nuevo.");
        }
    };

    const handleSaveStep = async (title: string, description: string) => {
        if (!selectedStep) return;
        await updateTemplateTask(selectedStep.id, title, description);
        setSteps((current) => current.map((step) =>
            step.id === selectedStep.id ? { ...step, title, description } : step
        ));
        setSelectedStep(null);
    };

    const handleSaveTemplate = async (title: string, description: string) => {
        await updateTemplate(id, title, description);
        onTemplateUpdate(title, description);
        setSelectedTemplate(null);
    };

    const handleDrag = (stepId: number, x: number, y: number) => {
        setPositions((prev) => ({ ...prev, [stepId]: { x, y } }));
    };

    const handleDragEnd = (stepId: number, x: number, y: number) => {
        setPositions((prev) => ({ ...prev, [stepId]: { x, y } }));
        updateTemplateTaskPosition(stepId, x, y).catch((err) => console.error(err));
    };

    const handleResize = (stepId: number, width: number, height: number) => {
        setSizes((prev) => ({ ...prev, [stepId]: { width, height } }));
    };

    const handleStartConnection = (stepId: number) => {
        setConnectingFrom(stepId);
    };

    const handleFinishConnection = async (stepId: number) => {
        if (connectingFrom !== null && connectingFrom !== stepId) {
            try {
                const conn = await createTemplateConnection(id, connectingFrom, stepId);
                setConnections((prev) => [...prev, conn]);
            } catch (err) {
                console.error(err);
            }
        }
        setConnectingFrom(null);
        setMousePos(null);
    };

    const getOutputPoint = (stepId: number) => {
        const pos = positions[stepId];
        const size = sizes[stepId];
        if (!pos || !size) return null;
        return { x: pos.x + size.width, y: pos.y + size.height / 2 };
    };

    const getInputPoint = (stepId: number) => {
        const pos = positions[stepId];
        const size = sizes[stepId];
        if (!pos || !size) return null;
        return { x: pos.x, y: pos.y + size.height / 2 };
    };

    return (
        <>
            <section className="w-full h-full flex flex-col">

                <div>
                    {coverUrl && (
                        <div className="flex justify-center">
                            <img
                                src={coverUrl}
                                alt="Portada del template"
                                className="w-[95%] h-32 object-center object-cover rounded-md"
                            />
                        </div>
                    )}
                    <div className="py-4">
                        <h2 className="text-[20px] font-bold px-8">{template.title}</h2>
                        <nav className="flex py-4 px-8 gap-4">
                            <button
                                className="text-[12px] text-slate-400 hover:text-slate-600 cursor-pointer flex gap-1 items-center"
                                onClick={() => setOpenModal(true)}>
                                <PlayingCards className="w-4 h-4" />agregar step
                            </button>

                            <button
                                className="text-[12px] cursor-pointer border-b p-0 text-cyan-600 hover:text-cyan-900 flex gap-1 items-center"
                                onClick={() => setSelectedTemplate(template)}>
                                <NotepadText className="w-4" /> Ver Detalles de Plantilla
                            </button>

                            <button
                                className="text-[12px] text-red-600 hover:text-slate-600 cursor-pointer flex gap-1 items-center"
                            //onClick={() => setOpenTemplateModal(true)}
                            >
                                <Trash className="w-4" /> Eliminar Plantilla
                            </button>
                        </nav>
                    </div>
                </div>
                <div
                    ref={containerRef}
                    onMouseDown={handlePanStart}
                    className="p-4 relative overflow-hidden flex-1"
                    style={{ cursor: panning ? "grabbing" : "grab" }}
                >
                    {steps.length === 0 && (
                        <p className="text-gray-500 text-sm">Sin steps aún</p>
                    )}

                    <div
                        style={{
                            transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
                            transformOrigin: "0 0",
                            width: "100%",
                            height: "100%",
                        }}
                    >
                        <svg className="absolute inset-0 pointer-events-none" style={{ width: 5000, height: 5000, overflow: "visible" }}>
                            {connections.map((conn) => {
                                const from = getOutputPoint(conn.from_task);
                                const to = getInputPoint(conn.to_task);
                                if (!from || !to) return null;

                                return (
                                    <path
                                        key={conn.id}
                                        d={`M ${from.x} ${from.y} C ${from.x + 60} ${from.y}, ${to.x - 60} ${to.y}, ${to.x} ${to.y}`}
                                        stroke="#c084fc"
                                        strokeWidth={2}
                                        fill="none"
                                    />
                                );
                            })}

                            {connectingFrom !== null && mousePos && (() => {
                                const from = getOutputPoint(connectingFrom);
                                if (!from) return null;
                                return (
                                    <path
                                        d={`M ${from.x} ${from.y} C ${from.x + 60} ${from.y}, ${mousePos.x - 60} ${mousePos.y}, ${mousePos.x} ${mousePos.y}`}
                                        stroke="#c084fc"
                                        strokeWidth={2}
                                        strokeDasharray="4"
                                        fill="none"
                                    />
                                );
                            })()}
                        </svg>

                        {steps.map((step) => (
                            <CardStep
                                key={step.id}
                                step={step}
                                x={positions[step.id]?.x ?? 0}
                                y={positions[step.id]?.y ?? 0}
                                scale={transform.scale}
                                onDrag={(x, y) => handleDrag(step.id, x, y)}
                                onDragEnd={(x, y) => handleDragEnd(step.id, x, y)}
                                onResize={(w, h) => handleResize(step.id, w, h)}
                                onStartConnection={() => handleStartConnection(step.id)}
                                onFinishConnection={() => handleFinishConnection(step.id)}
                                onViewMore={() => handleViewMore(step)}
                                onDelete={() => void handleDeleteStep(step)}
                            />
                        ))}
                    </div>
                </div>
            </section >

            <Modal isOpen={openModal} onClose={() => setOpenModal(false)} size="full">
                <form onSubmit={handleSubmit} className="w-full mx-auto flex flex-col gap-5 overflow-hidden">
                    <div className="flex gap-5 items-center">
                        <button type="submit" className="bg-slate-900 hover:bg-slate-700 rounded-md py-2 px-2 text-[12px]">
                            Guardar
                        </button>
                    </div>

                    <input
                        className="w-full text-[20px] font-bold focus:outline-none focus:ring-0"
                        type="text"
                        placeholder="Write the title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                    />
                    <hr className="text-slate-600" />
                    <textarea
                        className="w-full min-h-[500px] text-[12px] focus:outline-none focus:ring-0"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                    />
                </form>
            </Modal>

            <TaskDetailModal
                step={selectedStep}
                onClose={() => setSelectedStep(null)}
                onSave={handleSaveStep}
            />

            <TemplateDetailModal
                template={selectedTemplate}
                onClose={() => {
                    setSelectedTemplate(null);
                    // Refresca la portada en el header por si cambió en el modal
                    getImage("template", id)
                        .then((img) => setCoverUrl(img ? getImageUrl(img.filename) : null))
                        .catch(() => setCoverUrl(null));
                }}
                onSave={handleSaveTemplate}
            />
        </>
    )
}