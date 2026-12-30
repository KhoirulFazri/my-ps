"use client";

import { useEffect, useState, useCallback } from "react";
import { Search, Shield, Trash2, User } from "lucide-react";
import { formatDateID } from "@/lib/utils";

interface UserRow {
  id: number;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
  phone: string | null;
  provider: string;
  createdAt: string;
  _count: { transactions: number; reviews: number };
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: "50" });
      if (search.trim()) params.set("search", search.trim());
      const res = await fetch(`/api/users?${params.toString()}`);
      const json = await res.json();
      if (res.ok) setUsers(json.data || []);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const toggleRole = async (user: UserRow) => {
    setNotice("");
    const nextRole = user.role === "ADMIN" ? "USER" : "ADMIN";
    const res = await fetch(`/api/users/${user.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: nextRole }),
    });
    const json = await res.json();
    if (!res.ok) {
      setNotice(json.error || "Gagal mengubah role.");
      return;
    }
    setUsers((prev) =>
      prev.map((u) => (u.id === user.id ? { ...u, role: nextRole } : u))
    );
  };

  const handleDelete = async (user: UserRow) => {
    setNotice("");
    if (!confirm(`Hapus akun "${user.name}" (${user.email})?`)) return;
    const res = await fetch(`/api/users/${user.id}`, { method: "DELETE" });
    const json = await res.json();
    if (!res.ok) {
      setNotice(json.error || "Gagal menghapus akun.");
      return;
    }
    setUsers((prev) => prev.filter((u) => u.id !== user.id));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white">Manajemen Pengguna</h1>
        <p className="text-xs text-slate-400">
          Kelola akun pelanggan & hak akses administrator
        </p>
      </div>

      <div className="glass-card p-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama, email, atau nomor HP..."
            className="input-field pl-10"
          />
        </div>
        {notice && (
          <p className="mt-3 text-xs text-rose-300">{notice}</p>
        )}
      </div>

      <div className="glass-card overflow-hidden p-4 sm:p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-slate-400">
                <th className="pb-3 pr-4">Pengguna</th>
                <th className="pb-3 pr-4">Kontak</th>
                <th className="pb-3 pr-4">Role</th>
                <th className="pb-3 pr-4 text-center">Pesanan</th>
                <th className="pb-3 pr-4">Terdaftar</th>
                <th className="pb-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    Memuat pengguna...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    Tidak ada pengguna ditemukan.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="hover:bg-white/[0.02]">
                    <td className="py-3.5 pr-4">
                      <p className="font-semibold text-white">{u.name}</p>
                      <p className="text-xs text-slate-400">{u.email}</p>
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-slate-300">
                      <div>{u.phone || "-"}</div>
                      <div className="text-[11px] uppercase text-slate-500">
                        via {u.provider}
                      </div>
                    </td>
                    <td className="py-3.5 pr-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          u.role === "ADMIN"
                            ? "bg-amber-500/15 text-amber-300"
                            : "bg-blue-500/15 text-blue-300"
                        }`}
                      >
                        {u.role === "ADMIN" ? (
                          <Shield className="h-3 w-3" />
                        ) : (
                          <User className="h-3 w-3" />
                        )}
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3.5 pr-4 text-center font-mono text-xs text-slate-200">
                      {u._count.transactions}
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-slate-400">
                      {formatDateID(u.createdAt)}
                    </td>
                    <td className="py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void toggleRole(u)}
                          className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-slate-200 hover:bg-white/15"
                        >
                          Jadikan {u.role === "ADMIN" ? "USER" : "ADMIN"}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(u)}
                          className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20"
                          title="Hapus akun"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
