import { useEffect, useRef, useState } from "react";

import type { TemplateTask } from "../api/templateTasks";
import { Trash } from "lucide-react";

interface CardStepProps {
    x: number
    y: number
    scale: number
    onDrag: (x: number, y: number) => void
    onDragEnd: (x: number, y: number) => void
    onResize: (width: number, height: number) => void
    onStartConnection: () => void
    onFinishConnection: () => void
    onViewMore: () => void
    onDelete: () => void
    step: TemplateTask;
}

export const CardStep = (
    { step, x, y, scale, onDrag, onDragEnd, onResize, onStartConnection, onFinishConnection, onViewMore, onDelete }:
        CardStepProps) => {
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
        e.stopPropagation()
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
            className="bg-gray-950 rounded-2xl px-4 py-2 w-[200px] select-none border border-blue-900"
        >
            <div className="flex items-center gap-2">
                <div className="flex-col gap-2">
                    <h3 className="font-bold text-[14px] text-gray-200">{step.title}</h3>
                    <button
                        onMouseDown={(e) => e.stopPropagation()}
                        onClick={onViewMore}
                        className="text-[12px] cursor-pointer text-cyan-500">
                        ver nota
                    </button>
                </div>

                <button
                    type="button"
                    onMouseDown={(e) => e.stopPropagation()}
                    onClick={onDelete}
                    className="text-[12px] text-slate-400 hover:text-slate-600 cursor-pointer flex gap-1 items-center"
                    aria-label={`Eliminar step ${step.title}`}
                    title="Eliminar step"
                >
                    <Trash className="w-4" />
                </button>

                <div
                    onMouseDown={(e) => {
                        e.stopPropagation()
                        onStartConnection()
                    }}
                    className="absolute top-1/2 -right-2 -translate-y-1/2 w-3 h-3 rounded-full bg-blue-400 hover:bg-purple-300 cursor-crosshair"
                />
                <div
                    onMouseDown={(e) => {
                        e.stopPropagation()
                        onStartConnection()
                    }}
                    className="absolute top-1/2 -left-2 -translate-y-1/2 w-3 h-3 rounded-full bg-blue-400 hover:bg-purple-300 cursor-crosshair"
                />
            </div>
        </div>
    )
}