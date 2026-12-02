// All calls to the C# Reading List API live here.
const BOOKS_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5050/api/books";

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status; // 0 means the server could not be reached at all
  }
}

async function request(path, options, failureMessage) {
  let response;
  try {
    response = await fetch(BOOKS_URL + path, options);
  } catch {
    throw new ApiError(
      "Couldn't reach the reading list server. Make sure the API is running at http://localhost:5050, then try again.",
      0,
    );
  }

  if (response.ok) {
    // 204 No Content has no JSON body to read.
    if (response.status === 204) return null;
    return response.json();
  }

  if (response.status === 404) {
    throw new ApiError("That book isn't on your reading list anymore. It may have already been removed.", 404);
  }

  if (response.status === 400) {
    let reason = "Enter a book title.";
    try {
      const body = await response.json();
      if (typeof body === "string" && body.trim() !== "") reason = body;
    } catch {
      // Keep the default reason if the body isn't JSON.
    }
    throw new ApiError(`That title can't be saved. ${reason}`, 400);
  }

  throw new ApiError(`${failureMessage} The server had a problem (error ${response.status}). Please try again.`, response.status);
}

function jsonBody(method, title) {
  return {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  };
}

export function getBooks() {
  return request("", undefined, "Couldn't load your reading list.");
}

export function getBook(id) {
  return request(`/${id}`, undefined, "Couldn't open that book.");
}

export function addBook(title) {
  return request("", jsonBody("POST", title), "Couldn't add the book.");
}

export function updateBook(id, title) {
  return request(`/${id}`, jsonBody("PUT", title), "Couldn't save the new title.");
}

export function deleteBook(id) {
  return request(`/${id}`, { method: "DELETE" }, "Couldn't remove the book.");
}
