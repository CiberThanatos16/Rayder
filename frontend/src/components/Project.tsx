import { useState, useEffect, useCallback } from "react";
import { useParams } from "react-router";

import { uploadImage, getImage, getImageUrl } from "../api/images";

import { getTasksByProject, createTask, updateTaskPosition, updateTaskCompleted, updateTask, deleteTask } from "../api/tasks";
import { getConnectionsByProject, createConnection } from "../api/connections";
import type { Connection } from "../api/connections";
import { getProjectById, updateProject, updateProjectView } from "../api/projects";
import type { Project as ProjectType } from "../api/projects";

import { ClipboardList, PlayingCards, LayoutPanelTop, NotepadText, Save, Image, Trash } from "lucide-react";

import { useCanvasZoom } from "../hooks/useCanvasZoom";

import type { Task } from "../api/tasks";
import { CardTask } from "./CardTask";
import { TaskDetailModal } from "./Modals/TaskDetailModal";
import { ProjectDetailModal } from "./Modals/ProjectDetailModal";
import Modal from "./Modal";

import { createTemplateFromProject } from "../api/templates";

interface TaskPosition {
    x: number;
    y: number;
}

interface CanvasTransform {
    scale: number;
    x: number;
    y: number;
}

// ============ Componente externo: solo espera a que cargue el proyecto ============
export const Project = () => {
    const { id } = useParams<{ id: string }>();
    const [project, setProject] = useState<ProjectType | null>(null);

    useEffect(() => {
        if (!id) return;
        getProjectById(id)
            .then(setProject)
            .catch((err) => console.error(err));
    }, [id]);

    if (!id) return null;

    if (!project) {
        return (
            <div className="w-full h-full flex items-center justify-center text-gray-500 text-sm">
                Cargando...
            </div>
        );
    }

    // Solo se monta cuando ya tenemos la vista guardada -> useCanvasZoom recibe el valor correcto desde el inicio
    return (
        <ProjectCanvas
            key={id}
            id={id}
            project={project}
            initialView={{ scale: project.view_scale, x: project.view_x, y: project.view_y }}
        />
    );
};

// ============ Componente interno: el canvas real, con useCanvasZoom ya inicializado bien ============
interface ProjectCanvasProps {
    id: string;
    project: ProjectType;
    initialView: CanvasTransform;
}

const ProjectCanvas = ({ id, project: initialProject, initialView }: ProjectCanvasProps) => {

    const [projectData, setProjectData] = useState<ProjectType>(initialProject);
    const [selectedProject, setSelectedProject] = useState<ProjectType | null>(null);

    // Sincroniza cuando se cambia de proyecto
    useEffect(() => {
        setProjectData(initialProject);
    }, [initialProject]);


    const handleTransformSettled = useCallback((t: CanvasTransform) => {
        updateProjectView(id, t.x, t.y, t.scale).catch((err) => console.error(err));
    }, [id]);

    const { transform, containerRef, panning, handlePanStart, handlePanMove, handlePanEnd } = useCanvasZoom(
        initialView,
        handleTransformSettled
    );

    const [coverUrl, setCoverUrl] = useState<string | null>(null);

    const [tasks, setTasks] = useState<Task[]>([]);
    const [positions, setPositions] = useState<Record<number, TaskPosition>>({});
    const [openModal, setOpenModal] = useState(false);
    //const [openProject, setOpenProject] = useState(false);

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [taskImage, setTaskImage] = useState<File | null>(null);
    const [taskImagePreview, setTaskImagePreview] = useState<string | null>(null);
    const [draftTask, setDraftTask] = useState<Task | null>(null);
    const [taskSaveError, setTaskSaveError] = useState<string | null>(null);
    const [sizes, setSizes] = useState<Record<number, { width: number; height: number }>>({});
    const [connectingFrom, setConnectingFrom] = useState<number | null>(null);
    const [connections, setConnections] = useState<Connection[]>([]);
    const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(null);
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);

    const [openTemplateModal, setOpenTemplateModal] = useState(false);
    const [templateTitle, setTemplateTitle] = useState("");
    const [templateDescription, setTemplateDescription] = useState("");

    useEffect(() => {
        getTasksByProject(id)
            .then((data) => {
                setTasks(data);

                const initialPositions: Record<number, TaskPosition> = {};
                data.forEach((task, index) => {
                    const hasSavedPosition = task.pos_x !== 0 || task.pos_y !== 0;
                    initialPositions[task.id] = hasSavedPosition
                        ? { x: task.pos_x, y: task.pos_y }
                        : { x: 40 + (index % 5) * 220, y: 40 + Math.floor(index / 5) * 160 };
                });
                setPositions(initialPositions);
            })
            .catch((err) => console.error(err));

        getConnectionsByProject(id)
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

    useEffect(() => {
        getImage("project", id)
            .then((img) => setCoverUrl(img ? getImageUrl(img.filename) : null))
            .catch(() => setCoverUrl(null));
    }, [id]);

    useEffect(() => {
        if (!taskImage) {
            setTaskImagePreview(null);
            return;
        }

        const previewUrl = URL.createObjectURL(taskImage);
        setTaskImagePreview(previewUrl);
        return () => URL.revokeObjectURL(previewUrl);
    }, [taskImage]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            let task: Task;
            if (draftTask) {
                task = await updateTask(draftTask.id, title, description, false);
                setTasks((prev) => prev.map((item) => item.id === task.id ? task : item));
            } else {
                task = await createTask(id, title, description);
                setDraftTask(task);
                setTasks((prev) => [...prev, task]);
                setPositions((prev) => ({
                    ...prev,
                    [task.id]: { x: 40, y: 40 },
                }));
            }

            if (taskImage) {
                await uploadImage("task", task.id, taskImage);
            }

            setOpenModal(false);
            setTitle("");
            setDescription("");
            setTaskImage(null);
            setDraftTask(null);
            setTaskSaveError(null);
        } catch (err) {
            console.error(err);
            setTaskSaveError("No se pudo guardar la tarea o su imagen. Corrige el problema y vuelve a guardar.");
        }
    };

    const handleCloseTaskModal = () => {
        setOpenModal(false);
        setTitle("");
        setDescription("");
        setTaskImage(null);
        setDraftTask(null);
        setTaskSaveError(null);
    };

    const handleTaskImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setTaskImage(e.target.files?.[0] ?? null);
        setTaskSaveError(null);
    };

    const handleDrag = (taskId: number, x: number, y: number) => {
        setPositions((prev) => ({
            ...prev,
            [taskId]: { x, y },
        }));
    };

    const handleDragEnd = (taskId: number, x: number, y: number) => {
        setPositions((prev) => ({
            ...prev,
            [taskId]: { x, y },
        }));
        updateTaskPosition(taskId, x, y).catch((err) => console.error(err));
    };

    const handleResize = (taskId: number, width: number, height: number) => {
        setSizes((prev) => ({ ...prev, [taskId]: { width, height } }));
    };

    const handleStartConnection = (taskId: number) => {
        setConnectingFrom(taskId);
    };

    const handleFinishConnection = async (taskId: number) => {
        if (connectingFrom !== null && connectingFrom !== taskId) {
            try {
                const conn = await createConnection(id, connectingFrom, taskId);
                setConnections((prev) => [...prev, conn]);
            } catch (err) {
                console.error(err);
            }
        }
        setConnectingFrom(null);
        setMousePos(null);
    };

    const handleViewMore = (task: Task) => {
        setSelectedTask(task);
    };

    const handleDeleteTask = async (task: Task) => {
        if (!window.confirm(`¿Estás seguro de que quieres eliminar la tarea "${task.title}"?`)) return;
        try {
            await deleteTask(task.id);
            setTasks((prev) => prev.filter((item) => item.id !== task.id));
            setPositions((prev) => {
                const remaining = { ...prev };
                delete remaining[task.id];
                return remaining;
            });
            setConnections((prev) => prev.filter(
                (connection) => connection.from_task !== task.id && connection.to_task !== task.id
            ));
            if (selectedTask?.id === task.id) setSelectedTask(null);
        } catch (err) {
            console.error(err);
            window.alert("No se pudo eliminar la tarea. Inténtalo de nuevo.");
        }
    };

    const handleSaveTask = async (title: string, description: string, completed: boolean) => {
        if (!selectedTask) return;
        try {
            const updated = await updateTask(selectedTask.id, title, description, completed);
            setTasks((prev) =>
                prev.map((t) => (t.id === selectedTask.id ? { ...t, ...updated } : t))
            );
            setSelectedTask(null);
        } catch (err) {
            console.error(err);
        }
    };

    const handleSaveAsTemplate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await createTemplateFromProject(templateTitle, templateDescription, id);
            setOpenTemplateModal(false);
            setTemplateTitle("");
            setTemplateDescription("");
        } catch (err) {
            console.error(err);
        }
    };

    const getOutputPoint = (taskId: number) => {
        const pos = positions[taskId];
        const size = sizes[taskId];
        if (!pos || !size) return null;
        return { x: pos.x + size.width, y: pos.y + size.height / 2 };
    };

    const getInputPoint = (taskId: number) => {
        const pos = positions[taskId];
        const size = sizes[taskId];
        if (!pos || !size) return null;
        return { x: pos.x, y: pos.y + size.height / 2 };
    };

    const handleToggleComplete = async (taskId: number, completed: boolean) => {
        setTasks((prev) =>
            prev.map((t) => (t.id === taskId ? { ...t, completed: completed ? 1 : 0 } : t))
        );
        try {
            await updateTaskCompleted(taskId, completed);
        } catch (err) {
            console.error(err);
            setTasks((prev) =>
                prev.map((t) => (t.id === taskId ? { ...t, completed: completed ? 0 : 1 } : t))
            );
        }
    };

    //=============REFERENCIA AL BOTON DEL MODAL "ver nota del proyecto"
    const handleSaveProject = async (title: string, description: string) => {
        const updatedProject = await updateProject(id, title, description);
        setProjectData(updatedProject);
        setSelectedProject(null);

        try {
            const image = await getImage("project", id);
            setCoverUrl(image ? getImageUrl(image.filename) : null);
        } catch (err) {
            console.error(err);
        }
    }
    return (
        <>

            <section className="w-full h-full flex flex-col">
                {coverUrl && (
                    <img
                        src={coverUrl}
                        alt="Portada del template"
                        className="w-[95%] h-28 object-center object-cover rounded-lg mx-auto mt-4"
                    />
                )}
                <div className="py-4">
                    <h2 className="text-[20px] font-bold px-8">{projectData.title}</h2>
                    <nav className="flex py-4 px-8 gap-4">
                        <button
                            className="text-[12px] text-blue-500 hover:text-slate-600 cursor-pointer flex gap-1 items-center"
                            onClick={() => setOpenModal(true)}>
                            <PlayingCards className="w-4" /> agregar task
                        </button>

                        <button
                            className="text-[12px] text-slate-400 hover:text-slate-600 cursor-pointer flex gap-1 items-center"
                            onClick={() => setOpenTemplateModal(true)}>
                            <LayoutPanelTop className="w-4" /> guardar como plantilla
                        </button>
                        <button
                            className="text-[12px] cursor-pointer border-b p-0 text-cyan-600 hover:text-cyan-900 flex gap-1 items-center"
                            onClick={() => setSelectedProject(projectData)}>
                            <NotepadText className="w-4" /> Ver nota del proyecto
                        </button>
                        <button
                            className="text-[12px] text-slate-400 hover:text-slate-600 cursor-pointer flex gap-1 items-center"
                            onClick={() => setOpenTemplateModal(true)}>
                            <Trash className="w-4" /> Eliminar proyecto
                        </button>
                    </nav>
                </div>
                <div
                    ref={containerRef}
                    onMouseDown={handlePanStart}
                    className="p-4 relative overflow-hidden flex-1"
                    style={{ cursor: panning ? "grabbing" : "grab" }}
                >
                    {tasks.length === 0 && (
                        <p className="text-center flex flex-col items-center text-gray-500 text-2xl ">
                            <ClipboardList className="" />
                            Sin tareas aún
                            <span className="text-sm flex justify-center items-center gap-1">
                                presiona "<PlayingCards className="w-4" />agregar task" para crear una nueva tarea.
                            </span>
                        </p>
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
                                        stroke="#60a5fa"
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
                                        stroke="#60a5fa"
                                        strokeWidth={2}
                                        strokeDasharray="4"
                                        fill="none"
                                    />
                                );
                            })()}
                        </svg>

                        {tasks.map((task) => (
                            <CardTask
                                key={task.id}
                                task={task}
                                x={positions[task.id]?.x ?? 0}
                                y={positions[task.id]?.y ?? 0}
                                scale={transform.scale}
                                onDrag={(x, y) => handleDrag(task.id, x, y)}
                                onDragEnd={(x, y) => handleDragEnd(task.id, x, y)}
                                onResize={(w, h) => handleResize(task.id, w, h)}
                                onStartConnection={() => handleStartConnection(task.id)}
                                onFinishConnection={() => handleFinishConnection(task.id)}
                                onToggleComplete={(completed) => handleToggleComplete(task.id, completed)}
                                onViewMore={() => handleViewMore(task)}
                                onDelete={() => void handleDeleteTask(task)}
                            />
                        ))}
                    </div>
                </div>
            </section>

            {/*========================TASK DETAIL MODAL========================*/}
            <Modal isOpen={openModal} onClose={handleCloseTaskModal} size="full">
                <form onSubmit={handleSubmit} className="w-full mx-auto flex flex-col gap-5 overflow-hidden">
                    <nav className="flex gap-5 items-center">
                        <button type="submit" className="bg-slate-900 hover:bg-slate-700 rounded-md py-2 px-2 text-[12px] flex items-center gap-1">
                            <Save className="w-4 h-4" />Guardar
                        </button>

                        <label className="text-slate-400 hover:text-slate-200 text-[12px] cursor-pointer hover:border-b px-2 transition-colors flex items-center gap-1">
                            <Image className="w-4" />Agregar Imagen
                            <input type="file" accept="image/*,.gif" className="hidden" onChange={handleTaskImageChange} />
                        </label>
                    </nav>
                    {taskSaveError && <p role="alert" className="text-sm text-red-400">{taskSaveError}</p>}
                    <div className="lg:flex w-full lg:flex-row flex flex-col-reverse">
                        <div className="lg:w-[70%] w-full  mx-auto flex flex-col gap-2 overflow-hidden p-2 ">
                            <input
                                className="w-full text-[20px] font-bold focus:outline-none focus:ring-0"
                                type="text"
                                placeholder="Task title"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                required
                            />
                            <hr className="text-slate-600" />
                            <textarea
                                className="w-full min-h-[500px] text-[12px] focus:outline-none focus:ring-0"
                                value={description}
                                placeholder="Write in this << space >>."
                                onChange={(e) => setDescription(e.target.value)}
                            />
                        </div>
                        <div className="lg:w-[30%] mx-auto flex flex-col gap-5 overflow-hidden p-2 lg:border-l border-l-slate-700">
                            {taskImagePreview && (
                                <img src={taskImagePreview} alt="Vista previa de la imagen de la tarea" className="max-h-48 rounded-lg object-contain" />
                            )}
                        </div>
                    </div>
                </form>
            </Modal>

            <Modal isOpen={openTemplateModal} onClose={() => setOpenTemplateModal(false)}>
                <form onSubmit={handleSaveAsTemplate} className="w-full mx-auto flex flex-col gap-5 overflow-hidden">
                    <h2 className="text-lg font-medium">Guardar como plantilla</h2>
                    <input
                        className="w-full bg-gray-950 rounded-md p-2"
                        type="text"
                        placeholder="Nombre de la plantilla"
                        value={templateTitle}
                        onChange={(e) => setTemplateTitle(e.target.value)}
                        required
                    />
                    <textarea
                        className="w-full bg-gray-950 rounded-md p-2"
                        placeholder="Descripción"
                        value={templateDescription}
                        onChange={(e) => setTemplateDescription(e.target.value)}
                    />
                    <button type="submit">
                        Guardar plantilla
                    </button>
                </form>
            </Modal>

            <TaskDetailModal
                task={selectedTask}
                onClose={() => setSelectedTask(null)}
                onSave={handleSaveTask}
            />

            <ProjectDetailModal
                project={selectedProject}
                onClose={() => {
                    setSelectedProject(null);
                    // Refresca la portada en el header por si cambió en el modal
                    getImage("project", id)
                        .then((img) => setCoverUrl(img ? getImageUrl(img.filename) : null))
                        .catch(() => setCoverUrl(null));
                }}
                onSave={handleSaveProject}
            />
        </>
    )
}
