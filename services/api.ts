import axios from "axios";


const api = axios.create({
  baseURL: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api`,
});


api.interceptors.request.use(
  (config) => { 
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("access_token");

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);


api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.warn("Unauthorized - token invalid or expired");
    }
    return Promise.reject(error);
  }
);

/* =========================
   AUTH API
========================= */

export const authAPI = {
  signup: (data: { name: string; email: string; password: string }) =>
    api.post("/auth/signup", data).then((res) => res.data),

  login: (data: { email: string; password: string }) =>
    api.post("/auth/login", data).then((res) => res.data),

  me: () =>
    api.get("/users/me").then((res) => res.data),
};

/* =========================
   CHAT API
========================= */

 export const chatAPI = {
  getMessages: (chatId: string) =>
    api.get("/chat/history", { params: { chatId } }).then((res) => res.data),

  sendMessage: (data: { message: string; chatId: string }) =>
    api.post("/chat/send", data).then((res) => res.data),

  createNewChat: () =>
    api.post("/chat/create_new_chat").then((res) => res.data),

  getChatList: () =>
    api.get("/chat/list").then((res) => res.data),
};



export default api;
