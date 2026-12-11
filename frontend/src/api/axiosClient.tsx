import axios from "axios";
import { API_URL } from "./config";

//========== DEPLOY: Llamada al backend deploy ==========
const axiosClient = axios.create({ baseURL: API_URL });
export default axiosClient;

//========== LOCALHOST ==========
/*
const axiosClient = axios.create({
    baseURL: "http://localhost:4000/api",
    headers: {
        "Content-Type": "application/json",
    },
})

export default axiosClient
*/

