"use client";

// - TODO 3
import { useEffect, useRef, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
const MIN = 50;
const MAX = 4700;

function perkiraan(panjang) {
  return Math.max(3, Math.min(15, Math.ceil(panjang / 400)));
}

export default function Ringkas() {
  const [teks, setTeks] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [sisa, setSisa] = useState(0);
  const [hasil, setHasil] = useState(null);
  const [draf, setDraf] = useState("");
  const [galat, setGalat] = useState("");

  const kontrol = useRef(null);
  const jam = useRef(null);

  useEffect(() => {
    return () => {
      kontrol.current?.abort();
      clearInterval(jam.current);
    };
  }, []);

  async function kirim(e) {
    e.preventDefault();
    setGalat("");
    setHasil(null);

    const ctrl = new AbortController();
    kontrol.current = ctrl;
    setMemuat(true);
    setSisa(perkiraan(teks.length));
    jam.current = setInterval(() => setSisa((s) => (s > 0 ? s - 1 : 0)), 1000);

    try {
      const res = await fetch(`${API}/ringkas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teks }),
        signal: ctrl.signal,
      });

      if (!res.ok) {
        if (res.status === 422) {
          throw new Error(`Teks harus ${MIN}-${MAX} karakter. Periksa lagi.`);
        }
        if (res.status === 502) {
          throw new Error("Layanan AI sedang bermasalah (502). Coba lagi nanti.");
        }
        throw new Error(`Permintaan gagal (${res.status}).`);
      }

      const data = await res.json();
      setHasil(data);
      setDraf(data.poin.join("\n"));
        } catch (err) {
      if (err.name !== "AbortError") {
        setGalat(
          err instanceof TypeError
            ? "Tidak dapat menghubungi server. Pastikan API menyala."
            : err.message || "Terjadi kesalahan."
        );
      }
    } finally {
      clearInterval(jam.current);
      kontrol.current = null;
      setMemuat(false);
    }
  }

  function batalkan() {
    kontrol.current?.abort();
  }

  return (
    <main style={{ maxWidth: 720, margin: "2rem auto", padding: "0 1rem" }}>
      <h1>Ringkas pengumuman</h1>

      <form onSubmit={kirim}>
        <label htmlFor="teks">Teks pengumuman</label>
        <textarea
          id="teks"
          rows={8}
          value={teks}
          onChange={(e) => setTeks(e.target.value)}
          placeholder="Tempel pengumuman di sini..."
          style={{ width: "100%", marginTop: 4 }}
        />
        <p style={{ fontSize: 12, color: teks.length > MAX ? "crimson" : "#666" }}>
          {teks.length} / {MAX} karakter (minimal {MIN})
        </p>

        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button type="submit" disabled={memuat || teks.length < MIN}>
            {memuat ? "Merangkum..." : "Ringkas"}
          </button>
          <button type="button" onClick={batalkan} disabled={!memuat}>
            Batalkan
          </button>
        </div>
      </form>

      {memuat && (
        <p role="status" aria-live="polite" style={{ color: "#555" }}>
          Merangkum dengan AI, perkiraan {sisa} detik lagi...
        </p>
      )}

      {galat && (
        <p role="alert" style={{ color: "crimson" }}>
          {galat}
        </p>
      )}

      {hasil && (
        <section aria-label="Hasil ringkasan" style={{ marginTop: 16 }}>
          <p>
            <span
              style={{
                background: "#eef",
                border: "1px solid #99c",
                borderRadius: 4,
                padding: "2px 6px",
                fontSize: 12,
              }}
            >
              Dibuat AI
            </span>{" "}
            <span style={{ fontSize: 13, color: "#666" }}>
              kategori: {hasil.kategori} - periksa dan sunting sebelum dipakai.
            </span>
          </p>
          <label htmlFor="draf" style={{ fontSize: 13, color: "#444" }}>
            Poin ringkasan (bisa diedit, satu poin per baris)
          </label>
          <textarea
            id="draf"
            rows={4}
            value={draf}
            onChange={(e) => setDraf(e.target.value)}
            style={{ width: "100%", marginTop: 4 }}
          />
          <button type="button" onClick={() => alert("Tersimpan:\n\n" + draf)}>
            Pakai hasil ini
          </button>
        </section>
      )}
    </main>
  );
}