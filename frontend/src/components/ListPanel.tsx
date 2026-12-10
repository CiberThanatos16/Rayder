import Modal from "./Modal"
import { CirclePlus, Plus, Dot, Save, Image } from "lucide-react";

import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import ryderLogo from '../assets/ryder.png';
import { getTemplates } from "../api/templates";
import type { Template, ProjectSummary } from "../api/templates";
import { getProjectsByTemplate } from "../api/templates";
import { getProjectsWithoutTemplate } from "../api/projects";
import type { Project } from "../api/projects";
import { uploadImage } from "../api/images";

import { createProject, createProjectFromTemplate } from "../api/projects"
import { createTemplateFromScratch } from "../api/templates"

export const ListPanel = () => {

    const [templates, setTemplates] = useState<Template[]>([]);
    const [openTemplates, setOpenTemplates] = useState<Record<number, boolean>>({});
    const [templateProjects, setTemplateProjects] = useState<Record<number, ProjectSummary[]>>({});
    const [looseProjects, setLooseProjects] = useState<Project[]>([]);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const navigate = useNavigate();

    const [openCard, setOpenCard] = useState(false)
    const [title, setTitle] = useState("")
    const [description, setDescription] = useState("")

    const [openStepCard, setOpenStepCard] = useState(false)
    const [stepTitle, setStepTitle] = useState("")
    const [stepDescription, setStepDescription] = useState("")

    const [selectedTemplate, setSelectedTemplate] = useState<number | "">("")

    // Imagen para modal Nuevo Proyecto
    const [projectImageFile, setProjectImageFile] = useState<File | null>(null)
    const [projectImagePreview, setProjectImagePreview] = useState<string | null>(null)

    // Imagen para modal Nuevo Template
    const [templateImageFile, setTemplateImageFile] = useState<File | null>(null)
    const [templateImagePreview, setTemplateImagePreview] = useState<string | null>(null)

    const handleProjectImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return
        setProjectImageFile(file)
        setProjectImagePreview(URL.createObjectURL(file))
    }

    const handleTemplateImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return
        setTemplateImageFile(file)
        setTemplateImagePreview(URL.createObjectURL(file))
    }

    useEffect(() => {
        getTemplates()
            .then(setTemplates)
            .catch((err) => console.error(err));

        getProjectsWithoutTemplate()
            .then(setLooseProjects)
            .catch((err) => console.error(err));
    }, []);

    //funcion para obtener datos de templates
    useEffect(() => {
        if (openCard) {
            getTemplates().then(setTemplates).catch((err) => console.error(err));
        }
    }, [openCard]);

    //funcion para enviar datos y crear proyecto
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const project = selectedTemplate
                ? await createProjectFromTemplate(title, description, selectedTemplate)
                : await createProject(title, description);

            // Sube la portada si se seleccionó una
            if (projectImageFile) {
                await uploadImage("project", project.id, projectImageFile).catch(console.error)
            }

            setOpenCard(false);
            setTitle("");
            setDescription("");
            setProjectImageFile(null);
            setProjectImagePreview(null);
            navigate(`/project/${project.id}`);
        } catch (err) {
            console.error(err);
        }
    };

    //funcion para enviar datos y crear template desde cero
    const handleSubmitStep = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const template = await createTemplateFromScratch(stepTitle, stepDescription);

            // Sube la portada si se seleccionó una
            if (templateImageFile) {
                await uploadImage("template", template.id, templateImageFile).catch(console.error)
            }

            setOpenStepCard(false);
            setStepTitle("");
            setStepDescription("");
            setTemplateImageFile(null);
            setTemplateImagePreview(null);
            navigate(`/template/${template.id}`);
        } catch (err) {
            console.error(err);
        }
    };

    //manejador para subir imagenes de los proyectos

    // Navega y cierra el drawer en móvil
    const handleNavigate = (path: string) => {
        navigate(path);
        setDrawerOpen(false);
    };

    const toggleTemplate = async (templateId: number) => {
        const isOpening = !openTemplates[templateId];
        setOpenTemplates((prev) => ({ ...prev, [templateId]: isOpening }));

        // Carga los proyectos solo la primera vez que se abre
        if (isOpening && !templateProjects[templateId]) {
            try {
                const projects = await getProjectsByTemplate(templateId);
                setTemplateProjects((prev) => ({ ...prev, [templateId]: projects }));
            } catch (err) {
                console.error(err);
            }
        }
    };

    const panelContent = (
        <div className="flex flex-col h-full overflow-y-auto">
            {/* Cabecera */}
            <div className="items-center justify-between py-3  pb-8">
                <div className="flex items-center gap-1">
                    <img
                        src={ryderLogo}
                        className="cursor-pointer flex"
                        width="62px"
                        height="62px"
                        alt="Ryder"
                        onClick={() => handleNavigate("/")}
                    />

                    <h1 className="text-xl font-semibold">Rayder</h1>
                </div>

                <div className="flex items-center gap-3">
                    {/* Botón cerrar — solo visible en móvil/tablet cuando el drawer está abierto */}
                    <button
                        onClick={() => setDrawerOpen(false)}
                        aria-label="Cerrar menú"
                        className="md:hidden text-gray-500 hover:text-white text-base leading-none transition-colors"
                    >
                        ✕
                    </button>
                </div>
            </div>

            <div className="flex flex-col gap-2 mb-12">
                <button
                    onClick={() => {
                        setOpenCard(true)
                    }}
                    className=" hover:bg-gray-950 hover:text-white
                      text-blue-200 px-4 py-1 text-[14px] font-semibold cursor-pointer flex items-center gap-2">
                    <CirclePlus /> Nuevo Proyecto
                </button>

                <button
                    onClick={() => setOpenStepCard(true)}
                    className="hover:bg-gray-950 hover:text-white
                      text-blue-200 px-4 py-1 text-[14px] font-semibold cursor-pointer flex items-center gap-2">
                    <CirclePlus />  Nuevo template
                </button>
            </div>

            <div >
                <hr className="text-gray-800" />
            </div>

            {/* Plantillas con sus proyectos anidados */}
            <div className="px-2 flex-1">
                {templates.map((template) => (
                    <div key={template.id}>
                        <div className="flex items-center w-full gap-2">
                            <button
                                onClick={() => handleNavigate(`/template/${template.id}`)}
                                className=" flex items-center w-full text-left text-blue-300 text-[14px] py-2 hover:text-white transition-colors"
                            >
                                <Dot />{template.title}
                            </button>
                            <button
                                onClick={() => toggleTemplate(template.id)}
                                className="text-slate-500 hover:text-white px-2 transition-colors"
                            >
                                <span className={`inline-block transition-transform duration-200 ${openTemplates[template.id] ? "rotate-45" : ""}`}>
                                    <Plus className="w-4" />
                                </span>
                            </button>
                        </div>

                        {openTemplates[template.id] && (
                            <div className="pl-4">
                                {(templateProjects[template.id]?.length ?? 0) === 0 && (
                                    <p className="text-gray-600 text-[14px] py-1">Sin proyectos aún</p>
                                )}
                                {templateProjects[template.id]?.map((project) => (
                                    <button
                                        key={project.id}
                                        onClick={() => handleNavigate(`/project/${project.id}`)}
                                        className="flex w-full text-left text-gray-400 text-[12px] py-1 hover:text-white transition-colors"
                                    >
                                        <Dot />  {project.title}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                ))}

                {/* Proyectos sin plantilla, sueltos */}
                {looseProjects.length > 0 && (
                    <div className="mt-2 pt-2 px-4 border-t border-gray-800">
                        <p className="text-gray-600 text-[12px] pb-1">Sin plantilla</p>
                        {looseProjects.map((project) => (
                            <button
                                key={project.id}
                                onClick={() => handleNavigate(`/project/${project.id}`)}
                                className="block w-full text-left text-gray-400 text-[14px] py-1 hover:text-white transition-colors"
                            >
                                {project.title}
                            </button>
                        ))}
                    </div>
                )}

                {templates.length === 0 && looseProjects.length === 0 && (
                    <p className="text-gray-600 text-[11px] py-1">Sin proyectos aún</p>
                )}
            </div>
        </div>
    );

    return (
        <>
            {/* ── Botón hamburguesa — solo en móvil/tablet (oculto en desktop) ── */}
            <button
                onClick={() => setDrawerOpen(true)}
                aria-label="Abrir menú"
                className="md:hidden fixed top-3 left-3 z-50 flex flex-col gap-[5px] p-2 rounded-lg bg-gray-900 border border-blue-950 hover:bg-gray-800 transition-colors shadow-lg"
            >
                <span className="block w-5 h-[2px] bg-blue-300 rounded" />
                <span className="block w-5 h-[2px] bg-blue-300 rounded" />
                <span className="block w-5 h-[2px] bg-blue-300 rounded" />
            </button>

            {/* ── Overlay — solo en móvil/tablet cuando el drawer está abierto ── */}
            {drawerOpen && (
                <div
                    className="md:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
                    onClick={() => setDrawerOpen(false)}
                />
            )}

            {/* ── Panel en móvil/tablet: drawer deslizable ── */}
            <div
                className={`
                    md:hidden fixed top-0 left-0 z-50 h-full w-[72vw] max-w-[180px]
                    bg-black border-r border-blue-950
                    transform transition-transform duration-300 ease-in-out
                    ${drawerOpen ? "translate-x-0" : "-translate-x-full"}
                `}
            >
                {panelContent}
            </div>

            {/* ── Panel en desktop: estático, ancho completo de su contenedor ── */}
            <section className="hidden md:flex md:flex-col w-full h-full bg-black border-r border-blue-950 p-1">
                {panelContent}
            </section>

            {/*==========MODAL NUEVO PROYECTO ==========*/}
            <Modal isOpen={openCard} onClose={() => { setOpenCard(false); setProjectImageFile(null); setProjectImagePreview(null); }} size="full">
                <form onSubmit={handleSubmit} className="w-full mx-auto flex flex-col gap-5">
                    {projectImagePreview && (
                        <img src={projectImagePreview} alt="Portada" className="w-full h-28 object-cover rounded-lg" />
                    )}
                    <div className="flex gap-5 items-center">
                        <select
                            className="bg-slate-900 hover:bg-slate-700 rounded-md py-2 px-2 text-[12px] flex items-center gap-1"
                            value={selectedTemplate}
                            onChange={(e) => setSelectedTemplate(e.target.value ? Number(e.target.value) : "")}
                        >
                            <option value="">Sin plantilla (proyecto vacío)</option>
                            {templates.map((t) => (
                                <option key={t.id} value={t.id}>{t.title}</option>
                            ))}
                        </select>

                        <label className="text-slate-400 hover:text-slate-600 px-2 text-[12px] cursor-pointer flex items-center gap-1">
                            <Image className="w-4" />Agregar Portada
                            <input type="file" accept="image/*" className="hidden" onChange={handleProjectImageChange} />
                        </label>

                        <button type="submit" className="bg-slate-900 hover:bg-slate-700 rounded-md py-2 px-2 text-[12px] flex items-center gap-1">
                            <Save className="w-4 h-4" />Guardar
                        </button>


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

            {/*==========MODAL NUEVO TEMPLATE ==========*/}
            <Modal isOpen={openStepCard} onClose={() => { setOpenStepCard(false); setTemplateImageFile(null); setTemplateImagePreview(null); }} size="full">
                <form onSubmit={handleSubmitStep} className="w-full mx-auto flex flex-col gap-5">
                    {templateImagePreview && (
                        <img src={templateImagePreview} alt="Portada" className="w-full h-28 object-cover rounded-lg" />
                    )}
                    <div className="flex gap-5 items-center">
                        <button type="submit" className="bg-slate-900 hover:bg-slate-700 rounded-md py-2 px-2 text-[12px] flex items-center gap-1">
                            <Save className="w-4 h-4" />Guardar
                        </button>

                        <label className="text-slate-400 hover:text-slate-600 px-2 text-[12px] cursor-pointer flex items-center gap-1">
                            <Image className="w-4" />Agregar Portada
                            <input type="file" accept="image/*" className="hidden" onChange={handleTemplateImageChange} />
                        </label>
                    </div>

                    <input
                        className="w-full text-[20px] font-bold focus:outline-none focus:ring-0"
                        type="text"
                        placeholder="Template name"
                        value={stepTitle}
                        onChange={(e) => setStepTitle(e.target.value)}
                        required
                    />
                    <hr className="text-slate-800" />

                    <textarea
                        className="w-full min-h-[500px] text-[12px] focus:outline-none focus:ring-0"
                        placeholder="Write in this << space >>."
                        value={stepDescription}
                        onChange={(e) => setStepDescription(e.target.value)}
                    />

                </form>
            </Modal>

        </>
    );
};