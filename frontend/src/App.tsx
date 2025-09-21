import { useEffect, useState } from "react";

type Book = { id: number; title: string; author: string; year: number };
const API_BASE = "http://localhost:8080";

export default function App() {
  const [books, setBooks] = useState<Book[]>([]);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [year, setYear] = useState<number>(0);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Fetch all books
  const fetchBooks = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/books`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setBooks(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError("Gagal mengambil data: " + (err?.message ?? err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  // Tambah / update buku
  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!title.trim() || !author.trim() || !year) {
      setMessage("Title, Author & Year tidak boleh kosong");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      if (editingId) {
        const res = await fetch(`${API_BASE}/books/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, author, year }),
        });
        if (!res.ok) {
          const errText = await res.text();
          throw new Error(`HTTP ${res.status}: ${errText}`);
        }
        setMessage("Berhasil update buku");
      } else {
        const res = await fetch(`${API_BASE}/books`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, author, year }),
        });
        if (!res.ok) {
          const errText = await res.text();
          throw new Error(`HTTP ${res.status}: ${errText}`);
        }
        setMessage("Berhasil tambah buku");
      }
      setTitle("");
      setAuthor("");
      setYear(0);
      setEditingId(null);
      await fetchBooks();
    } catch (err: any) {
      setError("Gagal menyimpan: " + (err?.message ?? err));
    } finally {
      setSubmitting(false);
    }
  };

  // Edit buku
  const handleEdit = (b: Book) => {
    setEditingId(b.id);
    setTitle(b.title);
    setAuthor(b.author);
    setYear(b.year);
    setMessage(null);
    setError(null);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setTitle("");
    setAuthor("");
    setYear(0);
  };

  // Hapus buku
  const handleDelete = async (id: number) => {
    if (!confirm("Hapus buku ini?")) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/books/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`HTTP ${res.status}: ${errText}`);
      }
      setMessage("Berhasil hapus buku");
      setBooks(prev => prev.filter(book => book.id !== id));
    } catch (err: any) {
      setError("Gagal hapus: " + (err?.message ?? err));
    } finally {
      setSubmitting(false);
    }
  };

  // ===== LAYOUT =====
  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100vw",
        boxSizing: "border-box",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        fontFamily: "Inter, Arial, sans-serif",
        padding: 20,
        background: "transparent",
      }}
    >
      <div
        style={{
          width: 420,
          maxWidth: "95%",
          background: "#111",
          borderRadius: 12,
          boxShadow: "0 8px 30px rgba(0,0,0,0.6)",
          padding: 24,
          border: "1px solid rgba(255,255,255,0.04)",
          color: "#fff",
        }}
      >
        <h2 style={{ margin: 0, marginBottom: 12, fontSize: 20 }}>📚 Mini Library</h2>

        {message && (
          <div
            style={{
              background: "rgba(76,175,80,0.12)",
              color: "#8ee08e",
              padding: 8,
              borderRadius: 8,
              marginBottom: 10,
              fontSize: 13,
            }}
          >
            {message}
          </div>
        )}
        {error && (
          <div
            style={{
              background: "rgba(231,76,60,0.08)",
              color: "#ff9b9b",
              padding: 8,
              borderRadius: 8,
              marginBottom: 10,
              fontSize: 13,
            }}
          >
            {error}
          </div>
        )}

        {/* Form Input */}
        <form onSubmit={handleSubmit} style={{ marginBottom: 16 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title"
              style={{
                padding: "10px 12px",
                borderRadius: 8,
                border: "1px solid rgba(255,255,255,0.06)",
                background: "#141516",
                color: "#fff",
                outline: "none",
                fontSize: 14,
              }}
            />
            <input
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Author"
              style={{
                padding: "10px 12px",
                borderRadius: 8,
                border: "1px solid rgba(255,255,255,0.06)",
                background: "#141516",
                color: "#fff",
                outline: "none",
                fontSize: 14,
              }}
            />
            <input
              type="number"
              value={year || ""}
              onChange={(e) => setYear(Number(e.target.value))}
              placeholder="Year"
              style={{
                padding: "10px 12px",
                borderRadius: 8,
                border: "1px solid rgba(255,255,255,0.06)",
                background: "#141516",
                color: "#fff",
                outline: "none",
                fontSize: 14,
              }}
            />

            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="submit"
                disabled={submitting}
                style={{
                  flex: 1,
                  padding: "10px 12px",
                  borderRadius: 8,
                  border: "none",
                  cursor: "pointer",
                  background: "#27ae60",
                  color: "#fff",
                  fontWeight: 600,
                }}
              >
                {editingId
                  ? submitting
                    ? "Updating..."
                    : "Update Book"
                  : submitting
                    ? "Adding..."
                    : "Add Book"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  style={{
                    padding: "10px 12px",
                    borderRadius: 8,
                    border: "1px solid rgba(255,255,255,0.06)",
                    background: "transparent",
                    color: "#fff",
                    cursor: "pointer",
                    minWidth: 90,
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </div>
        </form>

        <hr
          style={{
            border: "none",
            height: 1,
            background: "rgba(255,255,255,0.03)",
            margin: "12px 0",
          }}
        />

        {/* List Buku */}
        <div style={{ maxHeight: 300, overflowY: "auto" }}>
          {loading ? (
            <div
              style={{
                padding: 10,
                textAlign: "center",
                color: "rgba(255,255,255,0.6)",
              }}
            >
              Loading...
            </div>
          ) : books.length === 0 ? (
            <div
              style={{
                padding: 10,
                textAlign: "center",
                color: "rgba(255,255,255,0.4)",
              }}
            >
              Tidak ada buku.
            </div>
          ) : (
            books.map((b) => (
              <div
                key={b.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "10px 12px",
                  marginBottom: 10,
                  borderRadius: 8,
                  background: "#0b0c0d",
                  border: "1px solid rgba(255,255,255,0.02)",
                }}
              >
                <div style={{ textAlign: "left" }}>
                  <div style={{ fontWeight: 700 }}>{b.title}</div>
                  <div
                    style={{
                      fontSize: 13,
                      color: "rgba(255,255,255,0.6)",
                    }}
                  >
                    {b.author} • {b.year}
                  </div>
                </div>

                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    onClick={() => handleEdit(b)}
                    style={{
                      padding: "6px 10px",
                      borderRadius: 6,
                      border: "1px solid rgba(255,255,255,0.06)",
                      background: "transparent",
                      color: "#fff",
                      cursor: "pointer",
                    }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(b.id)}
                    style={{
                      padding: "6px 10px",
                      borderRadius: 6,
                      border: "none",
                      background: "#c0392b",
                      color: "#fff",
                      cursor: "pointer",
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
