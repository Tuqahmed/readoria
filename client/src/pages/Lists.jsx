import { useEffect, useState } from "react";
import { Link } from "react-router"
import { Shuffle } from "lucide-react"
import { supabase } from "../supabase";

function Lists() {
    const [lists, setLists] = useState([])
    const [picks, setPicks] = useState({})

    useEffect(() => {
        supabase.from("lists")
            .select("*, list_books(books(id, title, user_books(status)))")
            .order("name")
            .then(({ data }) => setLists(data ?? []))
    }, [])

    function pickRandom(listId, unread) {
        const book = unread[Math.floor(Math.random() * unread.length)]
        setPicks({ ...picks, [listId]: book?.title ?? "Nothing left to read" })
    }

    return (
        <>
            <h1>My Reading Lists</h1>
            {lists.length === 0 && <p>Add a book to a list from its page.</p>}
            {lists.map((list) => {
                const books = list.list_books.map((x) => x.books)
                const unread = books.filter((b) => b.user_books?.status !== "read")
                return (
                    <section key={list.id}>
                        <h2>{list.name}</h2>
                        <p>{books.length - unread.length} of {books.length} read</p>
                        <ul>
                            {books.map((b) => (
                                <li key={b.id}><Link to={`/books/${b.id}`}>{b.title}</Link></li>
                            ))}
                        </ul>
                        <button onClick={() => pickRandom(list.id, unread)}>
                            <Shuffle size={16} /> Pick for me
                        </button>
                        {picks[list.id] && <p>{picks[list.id]}</p>}
                    </section>
                )
            })}
        </>
    )
}

export default Lists