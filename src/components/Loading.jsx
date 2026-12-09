export default function Loading({ full = false, text = "" }) {
  return (
    <div className={`ak-loader ${full ? "ak-loader--full" : ""}`} role="status" aria-live="polite">
      <div className="ak-loader__ring">
        <span className="ak-loader__mark">A</span>
      </div>
      <div className="ak-loader__name">AKBAR OSH</div>
      <div className="ak-loader__dots"><i /><i /><i /></div>
      {text && <p>{text}</p>}
    </div>
  );
}