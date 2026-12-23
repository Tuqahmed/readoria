import { useState } from "react";
import AddBook from "../components/AddBook";
import BookList from "../components/BookList";
import "./Library.css"

function Library() {
    const [refresh, setRefresh] = useState(0)

    return (
        <>
            <h1>My Library</h1>
            <AddBook onAdded={() => setRefresh((n) => n + 1)} />
            <BookList refresh={refresh} />
        </>
    )
}

export default Library