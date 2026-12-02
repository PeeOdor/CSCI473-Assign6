import { useCallback, useEffect, useState } from "react";
import { addBook, getBooks } from "./api.js";

export default function BookList({ onOpen, notice }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [title, setTitle] = useState("");
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState("");
  const [status, setStatus] = useState(notice);

  const loadBooks = useCallback(async () => {
    try {
      setBooks(await getBooks());
      setLoadError("");
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBooks();
  }, [loadBooks]);

  async function handleAdd(event) {
    event.preventDefault();
    setStatus("");
    setAddError("");

    if (title.trim() === "") {
      setAddError("Enter a book title. A title can't be blank or only spaces.");
      return;
    }

    setAdding(true);
    try {
      const saved = await addBook(title);
      setTitle("");
      setStatus(`Added "${saved.title}".`);
      await loadBooks();
    } catch (error) {
      setAddError(error.message);
    } finally {
      setAdding(false);
    }
  }

  return (
    <section aria-labelledby="list-heading">
      <h1 id="list-heading">Reading list</h1>

      <form className="add-form" onSubmit={handleAdd} noValidate>
        <label htmlFor="new-title">Book title</label>
        <div className="row">
          <input
            id="new-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            aria-invalid={addError !== ""}
            aria-describedby={addError ? "add-error" : undefined}
            disabled={adding}
            autoComplete="off"
          />
          <button type="submit" disabled={adding}>
            {adding ? "Adding…" : "Add book"}
          </button>
        </div>
        {addError && (
          <p id="add-error" className="error" role="alert">
            {addError}
          </p>
        )}
      </form>

      <p className="status" role="status">
        {status}
      </p>

      {loading && <p className="loading">Loading your books…</p>}

      {!loading && loadError && (
        <div className="error-box" role="alert">
          <p>{loadError}</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setLoadError("");
              loadBooks();
            }}
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !loadError && books.length === 0 && (
        <p className="empty">No books yet. Add your first title above.</p>
      )}

      {!loading && !loadError && books.length > 0 && (
        <>
          <p className="hint">Select a title to view, edit, or remove it.</p>
          <ul className="book-list">
            {books.map((book) => (
              <li key={book.id}>
                <button type="button" className="book-link" onClick={() => onOpen(book.id)}>
                  {book.title}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
