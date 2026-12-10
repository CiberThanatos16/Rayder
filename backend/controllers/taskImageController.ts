import { createImageHandlers } from "./imageController";

export const taskImage = createImageHandlers({
    table: "img_task",
    foreignKeyColumn: "id_task",
    imageColumn: "img_task",
});