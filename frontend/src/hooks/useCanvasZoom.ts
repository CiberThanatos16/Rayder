import { useState, useRef, useCallback, useEffect } from "react";

interface CanvasTransform {
    scale: number;
    x: number;
    y: number;
}

export function useCanvasZoom(
    initial: CanvasTransform = { scale: 0, x: 0, y: 0 },
    onTransformSettled?: (transform: CanvasTransform) => void,
    minScale = 0.0,
    maxScale = 2.5
) {


    const [transform, setTransform] = useState<CanvasTransform>(initial);
    const [panning, setPanning] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const panStart = useRef({ mouseX: 0, mouseY: 0, offsetX: 0, offsetY: 0 });
    const saveTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Guarda el transform 500ms después de que el usuario deja de moverse/hacer zoom
    const scheduleSave = useCallback((t: CanvasTransform) => {
        if (!onTransformSettled) return;
        if (saveTimeout.current) clearTimeout(saveTimeout.current);
        saveTimeout.current = setTimeout(() => {
            onTransformSettled(t);
        }, 500);
    }, [onTransformSettled]);


    const handleWheelNative = useCallback((e: WheelEvent) => {
        e.preventDefault();
        const container = containerRef.current;
        if (!container) return;

        const rect = container.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        setTransform((prev) => {
            const delta = -e.deltaY * 0.001;
            const newScale = Math.min(maxScale, Math.max(minScale, prev.scale * (1 + delta)));

            const worldX = (mouseX - prev.x) / prev.scale;
            const worldY = (mouseY - prev.y) / prev.scale;

            const newX = mouseX - worldX * newScale;
            const newY = mouseY - worldY * newScale;

            const next = { scale: newScale, x: newX, y: newY };
            scheduleSave(next);
            return next;
        });
    }, [minScale, maxScale, scheduleSave]);

    // Registra el listener manualmente con passive: false
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        container.addEventListener("wheel", handleWheelNative, { passive: false });
        return () => {
            container.removeEventListener("wheel", handleWheelNative);
        };
    }, [handleWheelNative]);

    // Se llama al hacer mousedown sobre el fondo del canvas (no sobre una card)
    const handlePanStart = useCallback((e: React.MouseEvent) => {
        setPanning(true);
        panStart.current = {
            mouseX: e.clientX,
            mouseY: e.clientY,
            offsetX: transform.x,
            offsetY: transform.y,
        };
    }, [transform.x, transform.y]);


    const handlePanMove = useCallback((e: MouseEvent) => {
        const deltaX = e.clientX - panStart.current.mouseX;
        const deltaY = e.clientY - panStart.current.mouseY;
        setTransform((prev) => {
            const next = {
                ...prev,
                x: panStart.current.offsetX + deltaX,
                y: panStart.current.offsetY + deltaY,
            };
            scheduleSave(next);
            return next;
        });
    }, [scheduleSave]);

    const handlePanEnd = useCallback(() => {
        setPanning(false);
    }, []);

    // Limpia el timeout pendiente si el componente se desmonta
    useEffect(() => {
        return () => {
            if (saveTimeout.current) clearTimeout(saveTimeout.current);
        };
    }, []);

    return { transform, containerRef, panning, handlePanStart, handlePanMove, handlePanEnd };

}