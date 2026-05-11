function EmptyState({ title, description }) {
  return (
    <div className="empty-state text-center p-4 rounded-4">
      <h4>{title}</h4>
      <p className="text-muted mb-0">{description}</p>
    </div>
  );
}

export default EmptyState;
