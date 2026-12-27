import { useState } from "react";
import { Plus } from "lucide-react"
import AddBook from "../components/AddBook";
import BookList from "../components/BookList";
import Modal from "../components/Modal";
import "./Library.css"

function Library() {
    const [refresh, setRefresh] = useState(0)
    const [adding, setAdding] = useState(false)

    function added() {
        setRefresh((n) => n + 1)
        setAdding(false)
    }

    return (
        <>
            <h1>My Library</h1>
            <p>Every story you've collected, all in one place.</p>
            <button onClick={() => setAdding(true)}><Plus size={16} /> Add a book</button>
            <Modal title="Add a book" open={adding} onClose={() => setAdding(false)}>
                <AddBook onAdded={added} />
            </Modal>
            <BookList refresh={refresh} />
        </>
    )
}

export default Library