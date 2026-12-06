"use client";

import { useState } from "react";

export default function FormMatkul({ onTersimpan }) {
  const [form, setForm] = useState({ kode: "", nama: "", sks: "" });
  const [galat, setGalat] = useState({});
  const [pesan, setPesan] = useState("");

  function ubah(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function tambah(nilai) {
    setGalat({});
    setPesan("");
    const res = await fetch("http://localhost:8000/matkul", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(nilai),
    });
    if (res.status === 422) {
      const { detail } = await res.json();
      const baru = {};
      for (const d of detail) baru[d.loc[1]] = d.msg;
      setGalat(baru);
      return;
    }
    if (res.status === 409) {
      const { detail } = await res.json();
      setGalat({ umum: detail });
      return;
    }
    if (!res.ok) {
      setGalat({ umum: "Gagal menyimpan. Coba lagi." });
      return;
    }
    setPesan("Mata kuliah tersimpan.");
    setForm({ kode: "", nama: "", sks: "" });
    onTersimpan();
  }

  function kirim(e) {
    e.preventDefault();
    tambah({ kode: form.kode, nama: form.nama, sks: Number(form.sks) });
  }

  return (
    <form onSubmit={kirim}>
      <div>
        <label>Kode </label>
        <input name="kode" value={form.kode} onChange={ubah} />
        {galat.kode && <p style={{ color: "red" }}>{galat.kode}</p>}
      </div>
      <div>
        <label>Nama </label>
        <input name="nama" value={form.nama} onChange={ubah} />
        {galat.nama && <p style={{ color: "red" }}>{galat.nama}</p>}
      </div>
      <div>
        <label>SKS </label>
        <input name="sks" value={form.sks} onChange={ubah} />
        {galat.sks && <p style={{ color: "red" }}>{galat.sks}</p>}
      </div>
      <button type="submit">Tambah</button>
      {galat.umum && <p style={{ color: "red" }}>{galat.umum}</p>}
      {pesan && <p>{pesan}</p>}
    </form>
  );
}