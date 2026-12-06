import './spinner.css';

function Spinner(): JSX.Element {
  return (
    <div className="spinner" role="status" aria-label="Loading offers">
      <span className="spinner__circle" />
      <span className="visually-hidden">Loading offers…</span>
    </div>
  );
}

export default Spinner;
