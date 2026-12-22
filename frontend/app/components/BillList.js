export default function BillList({ bills }) {
  if (bills.length === 0) return <p>Belum ada tagihan.</p>;
  return (
    <ul>
      {bills.map((bill) => (
        <li key={bill.id}>
          #{bill.id} - {bill.title}
        </li>
      ))}
    </ul>
  );
}
