"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { supabase } from "@/lib/supabase"
import Link from "next/link"

type Deal = {
  id: string
  title: string
  stage: string
  amount_clp: number | null
}

export default function AccountDetail() {
  const { id } = useParams()
  const [account, setAccount] = useState<any>(null)
  const [deals, setDeals] = useState<Deal[]>([])
  const [title, setTitle] = useState("")
  const [stage, setStage] = useState("Prospecto")
  const [amount, setAmount] = useState("")
  const [loading, setLoading] = useState(true)

  const load = async () => {
    const { data: accountData } = await supabase
      .from("accounts")
      .select("*")
      .eq("id", id)
      .single()

    setAccount(accountData)

    const { data: dealsData } = await supabase
      .from("deals")
      .select("id,title,stage,amount_clp")
      .eq("account_id", id)
      .order("created_at", { ascending: false })

    setDeals((dealsData ?? []) as Deal[])
    setLoading(false)
  }

  useEffect(() => {
    if (id) load()
  }, [id])

  const createDeal = async () => {
    const { data: sessionData } = await supabase.auth.getSession()
    const user = sessionData.session?.user
    if (!user) return alert("No hay sesión")

    if (!title.trim()) return alert("Falta título")

    const { error } = await supabase.from("deals").insert({
      owner_user_id: user.id,
      account_id: id,
      title: title.trim(),
      stage,
      amount_clp: amount ? Number(amount) : null,
    })

    if (error) return alert(error.message)

    setTitle("")
    setStage("Prospecto")
    setAmount("")
    await load()
  }

  if (loading) return <div className="p-8">Cargando...</div>
  if (!account) return <div className="p-8">No encontrado</div>

  return (
    <div className="p-8 space-y-6">
      <Link href="/accounts" className="underline">
        ← Volver
      </Link>

      <h1 className="text-2xl font-bold">{account.name}</h1>

      {/* Nueva oportunidad */}
      <div className="border p-4 space-y-3 bg-white text-black dark:bg-neutral-900 dark:text-neutral-100 dark:border-neutral-700">
        <div className="font-semibold">Nueva oportunidad</div>

        <input
          className="w-full border p-2 bg-white text-black dark:bg-neutral-900 dark:text-neutral-100 dark:border-neutral-700"
          placeholder="Título (ej: Winter 2026)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <div className="flex gap-3">
          <select
            className="border p-2 bg-white text-black dark:bg-neutral-900 dark:text-neutral-100 dark:border-neutral-700"
            value={stage}
            onChange={(e) => setStage(e.target.value)}
          >
            <option>Prospecto</option>
            <option>Calificando</option>
            <option>Propuesta</option>
            <option>Negociación</option>
            <option>Ganada</option>
            <option>Perdida</option>
          </select>

          <input
            className="border p-2 bg-white text-black dark:bg-neutral-900 dark:text-neutral-100 dark:border-neutral-700"
            placeholder="Monto CLP"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />

          <button
            className="px-4 py-2 bg-black text-white dark:bg-white dark:text-black"
            onClick={createDeal}
          >
            Crear
          </button>
        </div>
      </div>

      {/* Tabla oportunidades */}
      <div>
        <h2 className="text-lg font-semibold mb-2">Oportunidades</h2>

        <table className="w-full border text-sm bg-white text-black dark:bg-neutral-900 dark:text-neutral-100 dark:border-neutral-700">
          <thead className="bg-gray-100 text-black dark:bg-neutral-800 dark:text-neutral-100">
            <tr>
              <th className="text-left p-2">Título</th>
              <th className="text-left p-2">Etapa</th>
              <th className="text-left p-2">Monto</th>
            </tr>
          </thead>
          <tbody>
            {deals.map((d) => (
              <tr
                key={d.id}
                className="border-t border-neutral-200 dark:border-neutral-800 hover:bg-gray-50 dark:hover:bg-neutral-800/50"
              >
                <td className="p-2 text-black dark:text-neutral-100">
                  {d.title}
                </td>
                <td className="p-2 text-black dark:text-neutral-100">
                  {d.stage}
                </td>
                <td className="p-2 text-black dark:text-neutral-100">
                  {d.amount_clp
                    ? d.amount_clp.toLocaleString("es-CL")
                    : "-"}
                </td>
              </tr>
            ))}

            {deals.length === 0 && (
              <tr>
                <td
                  colSpan={3}
                  className="p-2 text-black dark:text-neutral-100"
                >
                  No hay oportunidades aún.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}