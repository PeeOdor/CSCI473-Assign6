import { useState } from "react";
import BookList from "./BookList.jsx";
import BookDetail from "./BookDetail.jsx";

export default function App() {
  // null shows the list; a number shows that book's detail view.
  const [selectedId, setSelectedId] = useState(null);
  // A message carried back to the list, such as "Removed Dune."
  const [listNotice, setListNotice] = useState("");

  function openBook(id) {
    setListNotice("");
    setSelectedId(id);
  }

  function backToList(notice = "") {
    setListNotice(notice);
    setSelectedId(null);
  }

  return (
    <main className="app">
      {selectedId === null ? (
        <BookList onOpen={openBook} notice={listNotice} />
      ) : (
        <BookDetail key={selectedId} id={selectedId} onBack={backToList} />
      )}
    </main>
  );
}
