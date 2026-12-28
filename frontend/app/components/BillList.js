export default function BillList({ bills }) {
  if (bills.length === 0) return <div className="kartu kosong">Belum ada tagihan.</div>;
  return (
    <ul className="daftar">
      {bills.map((bill) => (
        <li key={bill.id} className="kartu">
          <span className="nomor">#{bill.id}</span> <strong>{bill.title}</strong>
        </li>
      ))}
    </ul>
  );
}
