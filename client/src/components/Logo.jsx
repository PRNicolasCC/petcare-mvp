import { Link } from 'react-router-dom';
import { PawPrint } from 'lucide-react';

export default function Logo({ to, clear = false }) {
  const content = (
    <>
      <span className="logo__simbolo">
        <PawPrint aria-hidden="true" />
      </span>
      <span className="logo__nombre">PetCare</span>
    </>
  );

  const className = `logo ${clear ? 'logo--claro' : ''}`;

  if (to) {
    return (
      <Link className={className} to={to} aria-label="PetCare, ir al inicio">
        {content}
      </Link>
    );
  }

  return <span className={className}>{content}</span>;
}
