-- Soal 2
INSERT INTO mahasiswa (nim, nama) VALUES ('124140067', 'Yabes') RETURNING id;

INSERT INTO krs (mahasiswa_id, matkul_id, semester) VALUES
  (4, 1, 3),
  (4, 2, 3),
  (4, 3, 3);

-- Soal 3
SELECT
  m.nim,
  m.nama AS mahasiswa,
  mk.kode,
  mk.nama AS matkul,
  mk.sks,
  k.semester
FROM krs k
JOIN mahasiswa m ON m.id = k.mahasiswa_id
JOIN matkul mk ON mk.id = k.matkul_id
WHERE k.semester = 3
ORDER BY m.nim, mk.kode;

-- Soal 4
SELECT
  m.nim,
  m.nama,
  SUM(mk.sks) AS total_sks
FROM krs k
JOIN mahasiswa m ON m.id = k.mahasiswa_id
JOIN matkul mk ON mk.id = k.matkul_id
GROUP BY m.id, m.nim, m.nama
HAVING SUM(mk.sks) > 6
ORDER BY total_sks DESC, m.nim;