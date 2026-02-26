"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import Link from "next/link"

type Account = {
  id: string
  name: string
  status: string
  type: string
  industry: string | null
  city: string | null
}

export default function AccountsPage() {
  const [loading, setLoading] = useState(true)
  const [accounts, setAccounts] = useState<Account[]>([])

  const [name, setName] = useState("")
  const [status, setStatus] = useState<"activo" | "pausado">("activo")
  const [type, setType] = useState<"mayorista" | "corporativo" | "otro">(
    "mayorista"
  )

  const load = async () => {
    setLoading(true)

    const { data: sessionData, error: sessionErr } =
      await supabase.auth.getSession()

    if (sessionErr) {
      alert(sessionErr.message)
      setLoading(false)
      return
    }

    if (!sessionData.session) {
      window.location.href = "/login"
      return
    }

    const { data, error } = await supabase
      .from("accounts")
      .select("id,name,status,type,industry,city,created_at")
      .order("created_at", { ascending: false })

    if (error) {
      alert(error.message)
      setAccounts([])
    } else {
      setAccounts((data ?? []) as Account[])
    }

    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  const createAccount = async () => {
    const { data: sessionData, error: sessionErr } =
      await supabase.auth.getSession()

    if (sessionErr) return alert(sessionErr.message)

    const user = sessionData.session?.user
    if (!user) return alert("No hay sesión activa")

    const cleanName = name.trim()
    if (!cleanName) return alert("Falta nombre del cliente")

    const { error } = await supabase.from("accounts").insert({
      owner_user_id: user.id,
      name: cleanName,
      status,
      type,
    })

    if (error) return alert(error.message)

    setName("")
    setStatus("activo")
    setType("mayorista")
    await load()
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    window.location.href = "/login"
  }

  if (loading) return <div className="p-8">Cargando...</div>

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Clientes (Mayoristas)</h1>

        <div className="flex gap-3">
          <Link className="underline" href="/">
            Inicio
          </Link>
          <button
            className="border px-3 py-1 bg-white text-black dark:bg-neutral-900 dark:text-neutral-100 dark:border-neutral-700"
            onClick={signOut}
          >
            Cerrar sesión
          </button>
        </div>
      </div>

      {/* Nuevo cliente */}
      <div className="border p-4 space-y-3 bg-white text-black dark:bg-neutral-900 dark:text-neutral-100 dark:border-neutral-700">
        <div className="font-semibold">Nuevo cliente</div>

        <input
          className="w-full border p-2 bg-white text-black dark:bg-neutral-900 dark:text-neutral-100 dark:border-neutral-700"
          placeholder="Nombre (ej: Falabella)"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <div className="flex gap-3 flex-wrap">
          <select
            className="border p-2 bg-white text-black dark:bg-neutral-900 dark:text-neutral-100 dark:border-neutral-700"
            value={status}
            onChange={(e) => setStatus(e.target.value as any)}
          >
            <option value="activo">activo</option>
            <option value="pausado">pausado</option>
          </select>

          <select
            className="border p-2 bg-white text-black dark:bg-neutral-900 dark:text-neutral-100 dark:border-neutral-700"
            value={type}
            onChange={(e) => setType(e.target.value as any)}
          >
            <option value="mayorista">mayorista</option>
            <option value="corporativo">corporativo</option>
            <option value="otro">otro</option>
          </select>

          <button
            className="px-4 py-2 bg-black text-white dark:bg-white dark:text-black"
            onClick={createAccount}
          >
            Crear
          </button>
        </div>
      </div>

      {/* Lista */}
      <div className="space-y-2">
        <div className="font-semibold">Lista</div>

        <div className="overflow-x-auto border dark:border-neutral-700">
          <table className="w-full text-sm bg-white text-black dark:bg-neutral-900 dark:text-neutral-100">
            <thead className="bg-gray-100 text-black dark:bg-neutral-800 dark:text-neutral-100">
              <tr>
                <th className="text-left p-2">Nombre</th>
                <th className="text-left p-2">Estado</th>
                <th className="text-left p-2">Tipo</th>
                <th className="text-left p-2">Rubro</th>
                <th className="text-left p-2">Ciudad</th>
              </tr>
            </thead>

            <tbody>
              {accounts.map((a) => (
                <tr
                  key={a.id}
                  className="border-t border-neutral-200 dark:border-neutral-800 hover:bg-gray-50 dark:hover:bg-neutral-800/50"
                >
                  <td className="p-2 underline text-black dark:text-neutral-100">
                    <Link href={`/accounts/${a.id}`}>{a.name}</Link>
                  </td>

                  <td className="p-2 text-black dark:text-neutral-100">
                    {a.status}
                  </td>
                  <td className="p-2 text-black dark:text-neutral-100">
                    {a.type}
                  </td>
                  <td className="p-2 text-black dark:text-neutral-100">
                    {a.industry ?? "-"}
                  </td>
                  <td className="p-2 text-black dark:text-neutral-100">
                    {a.city ?? "-"}
                  </td>
                </tr>
              ))}

              {accounts.length === 0 && (
                <tr>
                  <td
                    className="p-2 text-black dark:text-neutral-100"
                    colSpan={5}
                  >
                    No hay clientes todavía.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}