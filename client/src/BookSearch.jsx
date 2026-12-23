import { useState } from "react";
function BookSearch({ onPick }) {
    const [query, setQuery] = useState("")
    const [results, setResults] = useState([])
    const [message, setMessage] = useState("")

    async function search(e) {
        e.preventDefault()
        setMessage("Searching...")
        try {
            const params = new URLSearchParams({
                q: query,
                limit: 5,
                fields: "key,title,author_name,cover_i,number_of_pages_median"
            })
            const res = await fetch("https://openlibrary.org/search.json?" + params)
            const data = await res.json()
            setResults(data.docs)
            setMessage(data.docs.length ? "" : "No books found")
        } catch {
            setMessage("Search failed. Try again.")
        }
    }

    function pick(book) {
        onPick({
            key: book.key,
            title: book.title,
            author: book.author_name?.join(", ") ?? "",
            pages: book.number_of_pages_median ?? "",
            cover: book.cover_i ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg` : ""
        })
        setResults([])
    }

    return (
        <form onSubmit={search}>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search books" required />
            <button>Search</button>
            <p>{message}</p>
            {results.map((book) => (
                <button type="button" key={book.key} onClick={() => pick(book)}>
                    {book.title} - {book.author_name?.[0]}
                </button>
            ))}
        </form>
    )
}

export default BookSearch