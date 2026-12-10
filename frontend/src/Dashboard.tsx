import { Outlet } from "react-router";
import { ListPanel } from "./components/ListPanel";

export const Dashboard = () => {
    return (
        <section className="w-screen h-screen flex bg-black text-white overflow-hidden">
            {/* Sidebar: oculto en móvil (el ListPanel usa drawer fixed), visible en tablet/desktop */}
            <div className="hidden md:block md:w-[22%] lg:w-[18%] border-r border-blue-950 h-full flex-shrink-0">
                <ListPanel />
            </div>

            {/* Área principal: ancho completo en móvil, ajustado en desktop */}
            <div className="w-full md:w-[78%] lg:w-[82%] h-screen flex flex-col overflow-hidden">
                <div className="flex-1 h-screen overflow-hidden">
                    <Outlet />
                </div>
            </div>

            {/* ListPanel en móvil: se renderiza fuera del flujo (drawer fixed) */}
            <div className="md:hidden">
                <ListPanel />
            </div>
        </section>
    );
};
