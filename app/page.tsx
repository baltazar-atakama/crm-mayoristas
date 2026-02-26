"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { useRouter } from "next/navigation"

export default function Home() {
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const checkUser = async () => {
      const { data } = await supabase.auth.getSession()

      if (!data.session) {
        router.push("/login")
      } else {
        setLoading(false)
      }
    }

    checkUser()
  }, [router])

  if (loading) return <div className="p-8">Cargando...</div>

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold">CRM Mayoristas</h1>
      <p>Estás logueado.</p>
    </div>
  )
}