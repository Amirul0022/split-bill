export function IlustrasiStruk({ className }) {
  return (
    <svg className={className} viewBox="0 0 120 90" aria-hidden="true">
      <circle cx="92" cy="40" r="28" fill="#fff" opacity=".18" />
      <g transform="rotate(-7 52 45)">
        <path d="M30 10h44v66l-7-5-7 5-8-5-8 5-7-5-7 5z" fill="#fff" />
        <path d="M39 24h26M39 35h26M39 46h18" stroke="#b7d9cd" strokeWidth="4" strokeLinecap="round" />
        <path d="M39 59h26" stroke="#0b7a66" strokeWidth="5" strokeLinecap="round" />
      </g>
      <path d="M82 38h24l-4 40H86z" fill="#ff7a59" />
      <path d="M94 38l6-22h10" stroke="#fff" strokeWidth="4" fill="none" />
      <circle cx="18" cy="62" r="10" fill="#ffd166" /><circle cx="14" cy="38" r="6" fill="#ffe3a3" />
    </svg>
  );
}

export function IlustrasiTeman({ className }) {
  const teman = [[150, 46, "#0b7a66"], [62, 98, "#ffb02e"], [238, 98, "#ff7a59"]];
  return (
    <svg className={className} viewBox="0 0 300 210" role="img" aria-label="Tiga teman membagi satu struk">
      <ellipse cx="150" cy="108" rx="140" ry="96" fill="#dff3ea" />
      {teman.map(([x, y, warna]) => (
        <g key={x}>
          <path d={`M${x - 32} ${y + 74}v-24q0-26 32-26t32 26v24z`} fill={warna} />
          <circle cx={x} cy={y} r="23" fill="#ffd3b0" />
          <path d={`M${x - 24} ${y - 3}q3-27 27-25 20 2 21 25-13-2-20-12-9 11-28 12`} fill="#0d2e2a" />
          <circle cx={x - 8} cy={y + 4} r="2.6" fill="#0d2e2a" /><circle cx={x + 8} cy={y + 4} r="2.6" fill="#0d2e2a" />
          <path d={`M${x - 8} ${y + 12}q8 7 16 0`} stroke="#0d2e2a" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        </g>
      ))}
      <path d="M112 96h76v102l-13-9-12 9-13-9-13 9-12-9-13 9z" fill="#fff" stroke="#0d2e2a" strokeWidth="3" />
      <path d="M125 117h50M125 134h50M125 151h36" stroke="#b7d9cd" strokeWidth="6" strokeLinecap="round" />
      <path d="M125 172h50" stroke="#0b7a66" strokeWidth="8" strokeLinecap="round" />
      <g fill="#ffd166" stroke="#0d2e2a" strokeWidth="2.5">
        <circle cx="68" cy="186" r="14" /><circle cx="236" cy="190" r="10" /><circle cx="256" cy="40" r="9" />
      </g>
    </svg>
  );
}

export function Banner({ judul, sub, children }) {
  return (
    <div className="banner">
      <div>
        <h1>{judul}</h1>
        {sub && <p>{sub}</p>}
        {children}
      </div>
      <IlustrasiStruk className="banner-gambar" />
    </div>
  );
}

const WARNA = ["#0b7a66", "#ffb02e", "#ff7a59", "#2f6f9f", "#8a5a9e"];
export function Avatar({ nama, i = 0 }) {
  return <span className="avatar" aria-hidden="true" style={{ background: WARNA[i % 5], color: i % 5 === 1 ? "#3b2600" : "#fff" }}>{nama[0]?.toUpperCase()}</span>;
}
