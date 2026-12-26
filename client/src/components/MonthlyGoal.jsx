import { useEffect, useState } from "react";
import { supabase } from "../supabase";

function MonthlyGoal() {
    const now = new Date()
    const y = now.getFullYear()
    const m = String(now.getMonth() + 1).padStart(2, "0")
    const month = `${y}-${m}-01`
    const end = `${y}-${m}-${new Date(y, now.getMonth() + 1, 0).getDate()}`
    const [goal, setGoal] = useState(null)
    const [done, setDone] = useState({})
    const [refresh, setRefresh] = useState(0)

    useEffect(() => {
        async function load() {
            const g = await supabase.from("monthly_goals").select("*").eq("month", month).maybeSingle()
            const r = await supabase.from("reading_instances").select("id")
                .gte("finished_on", month).lte("finished_on", end)
            const s = await supabase.from("reading_sessions").select("start_page, end_page")
                .gte("read_on", month).lte("read_on", end)
            setGoal(g.data)
            setDone({
                books: r.data?.length ?? 0,
                pages: s.data?.reduce((n, x) => n + x.end_page - x.start_page, 0) ?? 0,
                sessions: s.data?.length ?? 0
            })
        }
        load()
    }, [month, end, refresh])

    async function save(e) {
        e.preventDefault()
        const v = Object.fromEntries(new FormData(e.target))
        const { error } = await supabase.from("monthly_goals").upsert({
            month, books: v.books || null, pages: v.pages || null, sessions: v.sessions || null
        })
        if (error) alert(error.message)
        else setRefresh((n) => n + 1)
    }

    return (
        <form key={JSON.stringify(goal)} onSubmit={save}>
            <h2>This month</h2>
            {["books", "pages", "sessions"].map((k) => (
                <label key={k}>{k} goal {goal?.[k] && `(${done[k]} done)`}
                    <input name={k} type="number" min="1" defaultValue={goal?.[k] ?? ""} />
                </label>
            ))}
            <button>Save monthly goal</button>
        </form>
    )
}

export default MonthlyGoal