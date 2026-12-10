import { type Task } from "../api/tasks";

import { useEffect, useRef, useState } from "react";
import { Trash } from "lucide-react";

interface CardTaskProps {
    x: number
    y: number
    scale: number
    onDrag: (x: number, y: number) => void
    onDragEnd: (x: number, y: number) => void
    onResize: (width: number, height: number) => void
    onStartConnection: () => void
    onFinishConnection: () => void
    onToggleComplete: (completed: boolean) => void
    onViewMore: () => void
    onDelete: () => void
    task: Task;
}

export const CardTask = (
    { task, x, y, scale, onDrag, onDragEnd, onResize, onStartConnection, onFinishConnection, onToggleComplete, onViewMore, onDelete }:
        CardTaskProps) => {
    const [dragging, setDragging] = useState(false)
    const cardRef = useRef<HTMLDivElement>(null)
    const mouseStart = useRef({ x: 0, y: 0 })
    const posStart = useRef({ x: 0, y: 0 })
    const lastPos = useRef({ x, y })

    useEffect(() => {
        if (cardRef.current) {
            onResize(cardRef.current.offsetWidth, cardRef.current.offsetHeight)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const handleMouseDown = (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()  // ← evita que también se dispare el pan del canvas
        setDragging(true)
        mouseStart.current = { x: e.clientX, y: e.clientY }
        posStart.current = { x, y }
    }

    useEffect(() => {
        if (!dragging) return

        const handleMouseMove = (e: MouseEvent) => {
            const deltaX = (e.clientX - mouseStart.current.x) / scale
            const deltaY = (e.clientY - mouseStart.current.y) / scale


            const newX = posStart.current.x + deltaX
            const newY = posStart.current.y + deltaY

            lastPos.current = { x: newX, y: newY }
            onDrag(newX, newY)
        }

        const handleMouseUp = () => {
            setDragging(false)
            onDragEnd(lastPos.current.x, lastPos.current.y)
        }

        window.addEventListener("mousemove", handleMouseMove)
        window.addEventListener("mouseup", handleMouseUp)

        return () => {
            window.removeEventListener("mousemove", handleMouseMove)
            window.removeEventListener("mouseup", handleMouseUp)
        }
    }, [dragging, scale, onDrag, onDragEnd])

    return (
        <div
            ref={cardRef}
            onMouseDown={handleMouseDown}
            onMouseUp={() => onFinishConnection()}
            style={{ position: "absolute", left: x, top: y, cursor: dragging ? "grabbing" : "grab" }}
            className="bg-gray-950 rounded-2xl p-2 w-[200px] select-none border border-blue-900"
        >

            <div className="flex items-center gap-2">
                <div>
                    <input
                        type="checkbox"
                        checked={!!task.completed}
                        onMouseDown={(e) => e.stopPropagation()}
                        onChange={(e) => onToggleComplete(e.target.checked)}
                    />
                </div>
                <div className="flex-col gap-2">
                    <h3 className="font-bold text-[14px]">{task.title}</h3>
                    <button
                        onMouseDown={(e) => e.stopPropagation()}
                        onClick={onViewMore}
                        className="text-[12px] cursor-pointer border-b p-0 text-cyan-500">
                        ver nota
                    </button>

                    <div className=" flex gap-4">
                        {task.completed ? (
                            <span className="text-green-600 text-[10px] mt-2 inline-block">Completado</span>
                        ) : (
                            <span className="text-orange-500 text-[10px] mt-2 inline-block">Pendiente</span>
                        )}

                    </div>
                </div>
                <button
                    type="button"
                    onMouseDown={(e) => e.stopPropagation()}
                    onClick={onDelete}
                    className="text-[12px] text-slate-400 hover:text-slate-600 cursor-pointer flex gap-1 items-center"
                    aria-label={`Eliminar tarea ${task.title}`}
                    title="Eliminar tarea"
                >
                    <Trash className="w-4" />
                </button>
            </div>

            <div
                onMouseDown={(e) => {
                    e.stopPropagation()
                    onStartConnection()
                }}
                className="absolute top-1/2 -right-2 -translate-y-1/2 w-3 h-3 rounded-full bg-blue-400 hover:bg-blue-300 cursor-crosshair"
            />

            <div
                onMouseDown={(e) => {
                    e.stopPropagation()
                    onStartConnection()
                }}
                className="absolute top-1/2 -left-2 -translate-y-1/2 w-3 h-3 rounded-full bg-blue-400 hover:bg-blue-300 cursor-crosshair"
            />
        </div>
    )
}