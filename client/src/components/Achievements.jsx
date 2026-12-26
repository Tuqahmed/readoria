import { useEffect, useState } from "react";
import { Award, Lock } from "lucide-react"
import { supabase } from "../supabase";

function Achievements() {
    const [list, setList] = useState([])

    useEffect(() => {
        async function load() {
            const [r, s, c, se] = await Promise.all([
                supabase.from("reading_instances")
                    .select("finished_on, star_rating, books(book_genres(genre_id))")
                    .not("finished_on", "is", null),
                supabase.from("reading_sessions").select("start_page, end_page"),
                supabase.from("user_books").select("star_rating"),
                supabase.from("series").select("status")
            ])
            const reads = r.data ?? []
            const pages = (s.data ?? []).reduce((n, x) => n + x.end_page - x.start_page, 0)
            const genres = new Set(reads.flatMap((x) => x.books.book_genres.map((g) => g.genre_id)))
            const fiveStars = (c.data ?? []).filter((x) => Number(x.star_rating) === 5).length
            const series = se.data ?? []

            setList([
                ["Fisrt Book", reads.length, 1],
                ["10 Books Completed", reads.length, 10],
                ["1,000 Pages Read", pages, 1000],
                ["Five Genres Explored", genres.size, 5],
                ["Five-Star Collector", fiveStars, 10],
                ["Series Finisher", series.filter((x) => x.status === "completed").length, 1],
                ["Series Collector", series.length, 5]
            ])
        }
        load()
    }, [])

    return (
        <section>
            <h2>Achievements</h2>
            {list.map(([name, have, need]) => {
                const Icon = have >= need ? Award : Lock
                return (
                    <p key={name}>
                        <Icon size={18} aria-label={have >= need ? "Earned" : "Locked"} /> {name} · {Math.min(have, need)}/{need}
                    </p>
                )
            })}
        </section>
    )
}

export default Achievements