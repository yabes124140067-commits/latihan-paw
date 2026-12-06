"use client";

import { useEffect, useState } from "react";
import KartuMatkul from "../components/KartuMatkul";
import FormMatkul from "../components/FormMatkul";

export default function Beranda() {
  const [matkul, setMatkul] = useState([]);
  const [status, setStatus] = useState("memuat");

  function muat() {
    fetch("http://127.0.0.1:8000/matkul")
      .then((res) => {
        if (!res.ok) throw new Error("Gagal");
        return res.json();
      })
      .then((data) => {
        setMatkul(data);
        setStatus("selesai");
      })
      .catch(() => setStatus("gagal"));
  }

  useEffect(() => {
    muat();
  }, []);

  return (
    <main>
      <h1>Mata kuliah</h1>
      <FormMatkul onTersimpan={muat} />
      {status === "memuat" && <p>Memuat...</p>}
      {status === "gagal" && <p>Gagal mengambil data dari server.</p>}
      {matkul.map((m) => (
        <KartuMatkul key={m.kode} {...m} />
      ))}
    </main>
  );
}