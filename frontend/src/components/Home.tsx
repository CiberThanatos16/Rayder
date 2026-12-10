import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { ChevronDown, ChevronRight, FolderKanban, Layers3 } from "lucide-react";
import { getTemplates, getProjectsByTemplate } from "../api/templates";
import type { ProjectSummary, Template } from "../api/templates";
import { getProjectsWithoutTemplate } from "../api/projects";
import type { Project } from "../api/projects";
import { getImage, getImageUrl } from "../api/images";

type CoverEntity = "template" | "project";

const EntityCover = ({ entity, id }: { entity: CoverEntity; id: number }) => {
    const [imageUrl, setImageUrl] = useState<string | null>(null);

    useEffect(() => {
        let active = true;
        getImage(entity, id)
            .then((image) => {
                if (active) setImageUrl(image ? getImageUrl(image.filename) : null);
            })
            .catch((error: unknown) => {
                console.error(`No se pudo obtener la portada del ${entity}.`, error);
            });
        return () => {
            active = false;
        };
    }, [entity, id]);

    return (
        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-700 bg-slate-800 text-blue-300">
            {imageUrl ? (
                <img src={imageUrl} alt="" className="h-full w-full object-cover" />
            ) : entity === "template" ? (
                <Layers3 className="h-5 w-5" />
            ) : (
                <FolderKanban className="h-5 w-5" />
            )}
        </div>
    );
};

export const Home = () => {
    const navigate = useNavigate();
    const [templates, setTemplates] = useState<Template[]>([]);
    const [looseProjects, setLooseProjects] = useState<Project[]>([]);
    const [projectsByTemplate, setProjectsByTemplate] = useState<Record<number, ProjectSummary[]>>({});
    const [expandedTemplate, setExpandedTemplate] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);
    const [loadingTemplate, setLoadingTemplate] = useState<number | null>(null);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [templateErrors, setTemplateErrors] = useState<Record<number, string>>({});

    useEffect(() => {
        let active = true;
        Promise.all([getTemplates(), getProjectsWithoutTemplate()])
            .then(([templateData, projectData]) => {
                if (!active) return;
                setTemplates(templateData);
                setLooseProjects(projectData);
            })
            .catch((error: unknown) => {
                if (!active) return;
                setLoadError(error instanceof Error ? error.message : "No se pudieron cargar plantillas y proyectos.");
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    const handleTemplateSelect = async (templateId: number) => {
        if (expandedTemplate === templateId) {
            setExpandedTemplate(null);
            return;
        }

        setExpandedTemplate(templateId);
        if (projectsByTemplate[templateId]) return;

        setLoadingTemplate(templateId);
        setTemplateErrors((current) => {
            const next = { ...current };
            delete next[templateId];
            return next;
        });
        try {
            const projects = await getProjectsByTemplate(templateId);
            setProjectsByTemplate((current) => ({ ...current, [templateId]: projects }));
        } catch (error) {
            setTemplateErrors((current) => ({
                ...current,
                [templateId]: error instanceof Error ? error.message : "No se pudieron cargar los proyectos de esta plantilla.",
            }));
        } finally {
            setLoadingTemplate((current) => current === templateId ? null : current);
        }
    };

    const sectionClass = "rounded-2xl border border-slate-800 bg-slate-900/50 p-5 sm:p-6";
    const itemClass = "flex w-full items-center gap-4 rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-left transition hover:border-blue-400/40 hover:bg-slate-900";

    return (
        <main className="h-full overflow-y-auto bg-slate-950 px-5 py-8 text-slate-100 sm:px-8 sm:py-10 lg:px-12">
            <div className="mx-auto w-full max-w-5xl">
                <header className="mb-9">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-blue-300">Tu espacio de trabajo</p>
                    <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Bienvenido a <span className="font-bold text-blue-300">Rayder</span></h1>
                    <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
                        Selecciona una plantilla para ver sus proyectos o abre un proyecto independiente.
                    </p>
                </header>

                {loadError && (
                    <p role="alert" className="mb-6 rounded-xl border border-red-900/70 bg-red-950/40 p-4 text-sm text-red-300">
                        {loadError}
                    </p>
                )}

                {loading ? (
                    <p className="text-sm text-slate-400">Cargando plantillas y proyectos...</p>
                ) : (
                    <div className="grid gap-5 lg:grid-cols-2">
                        <section className={sectionClass} aria-labelledby="templates-heading">
                            <div className="mb-5 flex items-center justify-between">
                                <div>
                                    <h2 id="templates-heading" className="text-lg font-semibold text-white">Plantillas</h2>
                                    <p className="mt-1 text-sm text-slate-500">Selecciona una para ver sus proyectos.</p>
                                </div>
                                <Layers3 className="h-5 w-5 text-blue-300" />
                            </div>

                            {templates.length === 0 ? (
                                <p className="rounded-xl border border-dashed border-slate-800 p-5 text-sm text-slate-500">
                                    No hay plantillas todavía.
                                </p>
                            ) : (
                                <div className="space-y-3">
                                    {templates.map((template) => {
                                        const isExpanded = expandedTemplate === template.id;
                                        return (
                                            <div key={template.id} className="rounded-xl border border-slate-800 p-2">
                                                <button
                                                    type="button"
                                                    aria-expanded={isExpanded}
                                                    onClick={() => void handleTemplateSelect(template.id)}
                                                    className={`${itemClass} border-0 bg-transparent hover:bg-slate-900/70`}
                                                >
                                                    <EntityCover entity="template" id={template.id} />
                                                    <span className="min-w-0 flex-1">
                                                        <span className="block truncate font-medium text-slate-100">{template.title}</span>
                                                        <span className="mt-1 block truncate text-sm text-slate-500">{template.description || "Sin descripción"}</span>
                                                    </span>
                                                    {isExpanded ? (
                                                        <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                                                    ) : (
                                                        <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                                                    )}
                                                </button>

                                                {isExpanded && (
                                                    <div className="ml-4 mt-2 space-y-2 border-l border-slate-800 pl-3">
                                                        {loadingTemplate === template.id ? (
                                                            <p className="px-3 py-2 text-sm text-slate-500">Cargando proyectos...</p>
                                                        ) : templateErrors[template.id] ? (
                                                            <p role="alert" className="px-3 py-2 text-sm text-red-300">{templateErrors[template.id]}</p>
                                                        ) : (projectsByTemplate[template.id] ?? []).length === 0 ? (
                                                            <p className="px-3 py-2 text-sm text-slate-500">Esta plantilla aún no tiene proyectos.</p>
                                                        ) : (
                                                            projectsByTemplate[template.id].map((project) => (
                                                                <button
                                                                    key={project.id}
                                                                    type="button"
                                                                    onClick={() => navigate(`/project/${project.id}`)}
                                                                    className={`${itemClass} p-2.5`}
                                                                >
                                                                    <EntityCover entity="project" id={project.id} />
                                                                    <span className="min-w-0">
                                                                        <span className="block truncate text-sm font-medium text-slate-200">{project.title}</span>
                                                                        <span className="mt-1 block truncate text-xs text-slate-500">{project.description || "Sin descripción"}</span>
                                                                    </span>
                                                                </button>
                                                            ))
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </section>

                        <section className={sectionClass} aria-labelledby="loose-projects-heading">
                            <div className="mb-5 flex items-center justify-between">
                                <div>
                                    <h2 id="loose-projects-heading" className="text-lg font-semibold text-white">Proyectos sin plantilla</h2>
                                    <p className="mt-1 text-sm text-slate-500">Proyectos independientes de cualquier plantilla.</p>
                                </div>
                                <FolderKanban className="h-5 w-5 text-cyan-300" />
                            </div>

                            {looseProjects.length === 0 ? (
                                <p className="rounded-xl border border-dashed border-slate-800 p-5 text-sm text-slate-500">
                                    No hay proyectos independientes todavía.
                                </p>
                            ) : (
                                <div className="space-y-3">
                                    {looseProjects.map((project) => (
                                        <button
                                            key={project.id}
                                            type="button"
                                            onClick={() => navigate(`/project/${project.id}`)}
                                            className={itemClass}
                                        >
                                            <EntityCover entity="project" id={project.id} />
                                            <span className="min-w-0">
                                                <span className="block truncate font-medium text-slate-100">{project.title}</span>
                                                <span className="mt-1 block truncate text-sm text-slate-500">{project.description || "Sin descripción"}</span>
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </section>
                    </div>
                )}
            </div>
        </main>
    );
};
