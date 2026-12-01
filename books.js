// Personal albums and the three original empty mock books.
export const books = [
  {
    id: "memory", title: "memory", paper: "#182b49", ink: "#f0e9d8", height: 0.88,
    pages: ["memory/assets/memory.mp4", "memory/assets/photos/01.jpg", "memory/assets/photos/02.jpg", "memory/assets/photos/03.jpg", "memory/assets/photos/04.jpg", "memory/assets/photos/05.jpg", "memory/assets/photos/07-namsan-chat.jpg", "memory/index.html#note-08", "memory/assets/photos/06.jpg", "memory/assets/photos/07.jpg", "memory/assets/memory-09.mp4", "memory/assets/photos/10-hybe.jpg", "memory/assets/photos/09.jpg", "memory/assets/photos/10.jpg", "memory/assets/photos/11.jpg", "memory/assets/photos/12.jpg", "memory/assets/photos/13.jpg", "memory/assets/photos/14.jpg"],
    readerUrl: "memory/index.html",
  },
  {
    id: "food",
    title: "food",
    paper: "#183f35",
    ink: "#f0e9d8",
    height: 0.88,
    pages: Array.from({ length: 11 }, (_, i) => `food/assets/photos/${String(i + 1).padStart(2, "0")}.jpg`),
    readerUrl: "food/index.html",
  },
  {
    id: "kpop",
    title: "kpop",
    paper: "#722f43",
    ink: "#f0e9d8",
    height: 0.88,
    pages: Array.from({ length: 7 }, (_, i) => `kpop/assets/photos/${String(i + 1).padStart(2, "0")}.jpg`),
    readerUrl: "kpop/index.html",
  },

];

export function bookUrl(id) {
  return books.find((book) => book.id === id)?.readerUrl ?? `book.html?book=${encodeURIComponent(id)}`;
}

export function selectedBook(search) {
  const id = new URLSearchParams(search).get("book");
  return books.find((book) => book.id === id) ?? null;
}

