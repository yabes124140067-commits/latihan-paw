-- Soal 2
INSERT INTO mahasiswa (nim, nama) VALUES ('124140067', 'Yabes') RETURNING id;

INSERT INTO krs (mahasiswa_id, matkul_id, semester) VALUES
  (4, 1, 3),
  (4, 2, 3),
  (4, 3, 3);