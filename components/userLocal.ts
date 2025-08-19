export type User = { id: string; name: string };
function genId(){ const s = typeof crypto!=="undefined" && "randomUUID" in crypto ? (crypto as any).randomUUID() : Math.random().toString(36).slice(2); return s.split("-")[0].toUpperCase(); }
export function getUser(): User { if (typeof window==="undefined") return {id:"LOCAL", name:"Doctor"}; try { const raw=localStorage.getItem("qb_user"); if(raw) return JSON.parse(raw);} catch{} const user={id:genId(), name:"Doctor"}; localStorage.setItem("qb_user", JSON.stringify(user)); return user; }
export function setUserName(name: string){ if (typeof window==="undefined") return; const u=getUser(); const next={...u, name:name.trim()||"Doctor"}; localStorage.setItem("qb_user", JSON.stringify(next)); }


export function hasUser(): boolean { if (typeof window==="undefined") return false; try { return !!localStorage.getItem("qb_user"); } catch { return false; } }
