const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
async function request(path, options = {}) { const response = await fetch(`${API_BASE}${path}`, { ...options, headers: { 'Content-Type': 'application/json', ...(options.headers || {}) } }); const payload = await response.json().catch(() => ({})); if (!response.ok || payload.success === false) { const e=new Error(payload.message || 'Something went wrong'); e.status=response.status; throw e } return payload.data }
export const getRestaurant = slug => request(`/public/restaurants/${slug}`)
export const getMenu = slug => request(`/public/restaurants/${slug}/menu`)
export const placeOrder = body => request('/public/orders', { method:'POST', body:JSON.stringify(body) })
export const getOrder = n => request(`/public/orders/${encodeURIComponent(n)}`)
export const adminLogin = body => request('/admin/auth/login', { method:'POST', body:JSON.stringify(body) })
const authRequest=(path,token,options={})=>request(path,{...options,headers:{...(options.headers||{}),Authorization:`Bearer ${token}`}})
export const getAdminOrders=t=>authRequest('/admin/orders',t); export const getAdminDashboard=t=>authRequest('/admin/dashboard',t); export const updateOrderStatus=(id,status,t)=>authRequest(`/admin/orders/${id}/status`,t,{method:'PATCH',body:JSON.stringify({status})})
export const getAdminMenu=t=>authRequest('/admin/menu',t); export const createAdminMenu=(body,t)=>authRequest('/admin/menu',t,{method:'POST',body:JSON.stringify(body)}); export const updateAdminMenu=(id,body,t)=>authRequest(`/admin/menu/${id}`,t,{method:'PATCH',body:JSON.stringify(body)}); export const archiveAdminMenu=(id,t)=>authRequest(`/admin/menu/${id}`,t,{method:'DELETE'});
export const getAdminRestaurant=t=>authRequest('/admin/restaurant',t); export const updateAdminRestaurant=(body,t)=>authRequest('/admin/restaurant',t,{method:'PATCH',body:JSON.stringify(body)}); export const getAdminQr=t=>authRequest('/admin/qr',t)
