import {api,setToken,clearToken} from "./api";
export async function registerAdmin(p){return (await api.post("/api/auth/register",p)).data}
export async function login(p){const d=(await api.post("/api/auth/login",p)).data;if(d.token)setToken(d.token);return d}
export async function logout(){try{await api.post("/api/session/logout")}finally{clearToken()}}