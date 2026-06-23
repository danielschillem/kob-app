import axios from "axios";

const api = axios.create({
    baseURL: "http://127.0.0.1:8000/api",
    withCredentials: true, // IMPORTANT
});


//  TOKEN AUTO + FIX HEADERS
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        // ❗ IMPORTANT : ne pas forcer Content-Type si FormData
        if (!(config.data instanceof FormData)) {
            config.headers["Content-Type"] = "application/json";
        }

        // Permet à Laravel de renvoyer les bons headers CORS (surtout avec credentials)
        config.headers.Accept = "application/json";
        return config;
    },
    (error) => Promise.reject(error)
);

//  GESTION ERREURS
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;

        // ❗ 401 = pas connecté
        if (status === 401) {
            console.warn("Utilisateur non authentifié");

            localStorage.removeItem("token");
            localStorage.removeItem("user");

            window.location.href = "/login";
        }

        // ❗ 403 = accès refusé (mais connecté)
        if (status === 403) {
            console.warn("Accès refusé");
        }

        console.error("API ERROR :", error.response?.data || error.message);

        return Promise.reject(error);
    }
    
);

export default api;