export function Spinner() {
  return (
    <div data-testid="loading" className="flex justify-center items-center py-16">
      <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
    </div>
  );
}
