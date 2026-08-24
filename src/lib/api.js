import axios from "axios";
export const api=axios.create({baseURL:"",headers:{"Content-Type":"application/json"}});
export function getToken(){return typeof window==="undefined"?null:sessionStorage.getItem("india_post_blog_token")}
export function setToken(t){if(typeof window!=="undefined")sessionStorage.setItem("india_post_blog_token",t)}
export function clearToken(){if(typeof window!=="undefined")sessionStorage.removeItem("india_post_blog_token")}
api.interceptors.request.use(c=>{const t=getToken();if(t)c.headers.Authorization=`Bearer ${t}`;return c});
api.interceptors.response.use(r=>r,e=>{if(e.response?.status===401&&typeof window!=="undefined"){clearToken();if(location.pathname!=="/login")location.href="/login?message=session-ended"}return Promise.reject(e)});