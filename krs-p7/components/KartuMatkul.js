// TODO 1.1: komponen KartuMatkul({ kode, nama, sks }) berupa <article> bergaya kartu.module.css
export default function KartuMatkul({ kode, nama, sks }) {
  return (
    <article>
      <h2>{nama}</h2>
      <p>{kode} - {sks} SKS</p>
    </article>
  );
}