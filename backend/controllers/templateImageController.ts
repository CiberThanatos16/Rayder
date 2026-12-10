import { createImageHandlers } from "./imageController";

export const templateImage = createImageHandlers({
    table: "img_template",
    foreignKeyColumn: "id_template",
    imageColumn: "img_template",
});