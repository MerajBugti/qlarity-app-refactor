"use client";
import { useEffect, useState } from "react";

type U = { id: string; name: string; created_at?: string };

export default function AdminUsersPage(){
  const [users, setUsers] = useState<U[]>([]);
  useEffect(()=>{
    try {
      const raw = localStorage.getItem("qb_user");
      const one = raw ? [JSON.parse(raw)] : [];
      setUsers(one);
    } catch { setUsers([]); }
  },[]);
  return (
    <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow p-6">
      <h2 className="text-xl font-bold mb-4">Users (Demo)</h2>
      <p className="text-sm text-gray-600 mb-4">This shows a stub list from local storage. Connect Supabase to see real users.</p>
      <div className="divide-y">
        {users.length===0 && <div className="text-sm text-gray-500">No users yet.</div>}
        {users.map(u=>(
          <div key={u.id} className="py-2 flex items-center justify-between">
            <div><div className="font-medium">{u.name}</div><div className="text-xs text-gray-500">ID: {u.id}</div></div>
            <button className="px-2 py-1 rounded bg-gray-100">Details</button>
          </div>
        ))}
      </div>
    </div>
  );
}