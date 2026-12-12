export default function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <div className="mensaje-vacio">
      {Icon ? <Icon size={34} aria-hidden="true" /> : null}
      <h2 className="subtitulo">{title}</h2>
      {message ? <p>{message}</p> : null}
      {action}
    </div>
  );
}
