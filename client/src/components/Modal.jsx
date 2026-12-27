import { useEffect, useRef } from "react";
import { X } from "lucide-react"
import "../styles/modal.css"

function Modal({ title, open, onClose, children }) {
    const ref = useRef(null)

    useEffect(() => {
        if (open) ref.current.showModal()
        else ref.current.close()
    }, [open])

    return (
        <dialog ref={ref} className="modal" onClose={onClose} aria-label={title}>
            <div className="modal-header">
                <h2>{title}</h2>
                <button type="button" className="secondary" onClick={onClose} aria-label="Close">
                    <X size={18} />
                </button>
            </div>
            {open && children}
        </dialog>
    )
}

export default Modal