import { createImageHandlers } from "./imageController";

export const projectImage = createImageHandlers({
    table: "port_project",
    foreignKeyColumn: "id_project",
    imageColumn: "img_port",
});