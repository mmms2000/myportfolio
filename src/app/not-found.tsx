export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-background text-foreground">
      <h1 className="text-4xl font-bold">404</h1>
      <a href="/" className="cosmic-button">
        Back home
      </a>
    </div>
  );
}
