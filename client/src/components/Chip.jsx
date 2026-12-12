import { statusLabel, statusTone } from '../lib/format.js';

export default function Chip({ status }) {
  return <span className={`chip chip--${statusTone(status)}`}>{statusLabel(status)}</span>;
}
