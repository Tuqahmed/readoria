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
                q: query, maxResults: 5, key: import.meta.env.VITE_GOOGLE_BOOKS_KEY
            })
            const res = await fetch("https://www.googleapis.com/books/v1/volumes?" + params)
            if (!res.ok) throw new Error()
            const data = await res.json()
            setResults(data.items ?? [])
            setMessage(data.items ? "" : "No books found")
        } catch {
            setMessage("Search failed. Try again.")
        }
    }

    function pick(item) {
        const info = item.volumeInfo
        const date = info.publishedDate ?? ""
        onPick({
            key: item.id,
            title: info.title,
            author: info.authors?.join(", ") ?? "",
            pages: info.pageCount || "",
            cover: info.imageLinks?.thumbnail?.replace("http:", "https:") ?? "",
            genres: info.categories ?? [],
            details: {
                subtitle: info.subtitle,
                publisher: info.publisher,
                publication_date: date.length === 10 ? date : null,
                isbn: info.industryIdentifiers?.find((i) => i.type === "ISBN_13")?.identifier,
                language: info.language,
                description: info.description
            }
        })
        setResults([])
    }

    return (
        <form onSubmit={search}>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search books" required />
            <button>Search</button>
            <p>{message}</p>
            {results.map((book) => (
                <button type="button" key={book.id} onClick={() => pick(book)}>
                    {book.volumeInfo.title} - {book.volumeInfo.authors?.[0]}
                </button>
            ))}
        </form>
    )
}

export default BookSearch