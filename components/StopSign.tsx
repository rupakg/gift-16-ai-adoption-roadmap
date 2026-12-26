// Red stop-sign octagon shown before the data-handling line. Decorative: the sentence carries the meaning.
export default function StopSign() {
  return (
    <svg className="stop-sign" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M7.3 1h9.4L23 7.3v9.4L16.7 23H7.3L1 16.7V7.3z" fill="#B3261E" />
      <path d="M8.1 3h7.8L21 8.1v7.8L15.9 21H8.1L3 15.9V8.1z" fill="none" stroke="#fff" strokeWidth="1.4" />
      <text x="12" y="14.3" textAnchor="middle" fill="#fff" fontSize="6.4" fontWeight="700" fontFamily="Arial, Helvetica, sans-serif">STOP</text>
    </svg>
  );
}
