export function ErrorState({ title, detail }: { title?: string; detail: string }) {
  return (
    <div className="alert alert-error">
      <strong>{title || 'Something went wrong'}</strong>
      <div>{detail}</div>
    </div>
  );
}
