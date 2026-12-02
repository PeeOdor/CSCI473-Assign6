import { useEffect, useState } from "react";
import { deleteBook, getBook, updateBook } from "./api.js";

export default function BookDetail({ id, onBack }) {
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null); // { message, status }
  const [reloadCount, setReloadCount] = useState(0);

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState("");

  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const [status, setStatus] = useState("");
  // Set when the API says this book no longer exists.
  const [gone, setGone] = useState(false);

  // Request this one book by ID whenever the view opens (or the reader retries).
  useEffect(() => {
    let ignore = false;

    getBook(id)
      .then((result) => {
        if (!ignore) setBook(result);
      })
      .catch((error) => {
        if (ignore) return;
        setLoadError({ message: error.message, status: error.status });
        if (error.status === 404) setGone(true);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [id, reloadCount]);

  function startEdit() {
    setDraft(book.title);
    setEditError("");
    setStatus("");
    setConfirmingDelete(false);
    setEditing(true);
  }

  function cancelEdit() {
    setEditing(false);
    setEditError("");
  }

  async function handleSave(event) {
    event.preventDefault();
    setEditError("");
    setStatus("");

    if (draft.trim() === "") {
      setEditError("Enter a book title. A title can't be blank or only spaces.");
      return;
    }

    setSaving(true);
    try {
      const saved = await updateBook(id, draft);
      // PUT returns 200 with the book; fall back to a fresh read if it ever sends 204.
      setBook(saved ?? (await getBook(id)));
      setEditing(false);
      setStatus("Saved.");
    } catch (error) {
      if (error.status === 404) setGone(true);
      setEditError(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setDeleteError("");
    setDeleting(true);
    try {
      await deleteBook(id);
      onBack(`Removed "${book.title}".`);
    } catch (error) {
      if (error.status === 404) setGone(true);
      setDeleteError(error.message);
      setConfirmingDelete(false);
      setDeleting(false);
    }
  }

  const backButton = (
    <button type="button" className="secondary" onClick={() => onBack()}>
      ← Back to reading list
    </button>
  );

  if (loading) {
    return (
      <section aria-labelledby="detail-heading">
        <nav className="back">{backButton}</nav>
        <h1 id="detail-heading">Book</h1>
        <p className="loading">Loading book…</p>
      </section>
    );
  }

  if (loadError) {
    return (
      <section aria-labelledby="detail-heading">
        <nav className="back">{backButton}</nav>
        <h1 id="detail-heading">Book not available</h1>
        <div className="error-box" role="alert">
          <p>{loadError.message}</p>
          {loadError.status !== 404 && (
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setLoadError(null);
                setReloadCount((n) => n + 1);
              }}
            >
              Try again
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="detail-heading">
      <nav className="back">{backButton}</nav>

      <h1 id="detail-heading" className="book-title">
        {book.title}
      </h1>
      <dl className="facts">
        <dt>Book ID</dt>
        <dd>{book.id}</dd>
        <dt>Title</dt>
        <dd>{book.title}</dd>
      </dl>

      <p className="status" role="status">
        {status}
      </p>

      {editing ? (
        <form className="edit-form" onSubmit={handleSave} noValidate>
          <label htmlFor="edit-title">New title</label>
          <input
            id="edit-title"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            aria-invalid={editError !== ""}
            aria-describedby={editError ? "edit-error" : undefined}
            disabled={saving}
            autoComplete="off"
            autoFocus
          />
          {editError && (
            <p id="edit-error" className="error" role="alert">
              {editError}
            </p>
          )}
          <div className="row">
            <button type="submit" disabled={saving || gone}>
              {saving ? "Saving…" : "Save title"}
            </button>
            <button type="button" className="secondary" onClick={cancelEdit} disabled={saving}>
              Cancel
            </button>
          </div>
        </form>
      ) : confirmingDelete ? (
        <div className="confirm" role="alertdialog" aria-labelledby="confirm-text">
          <p id="confirm-text">
            Delete <strong>{book.title}</strong> from your reading list? This can't be undone.
          </p>
          <div className="row">
            <button type="button" className="danger" onClick={handleDelete} disabled={deleting} autoFocus>
              {deleting ? "Deleting…" : "Yes, delete"}
            </button>
            <button type="button" className="secondary" onClick={() => setConfirmingDelete(false)} disabled={deleting}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="row actions">
          <button type="button" onClick={startEdit} disabled={gone}>
            Edit title
          </button>
          <button
            type="button"
            className="danger"
            onClick={() => {
              setStatus("");
              setDeleteError("");
              setConfirmingDelete(true);
            }}
            disabled={gone}
          >
            Delete book
          </button>
        </div>
      )}

      {deleteError && (
        <p className="error" role="alert">
          {deleteError}
        </p>
      )}
    </section>
  );
}
