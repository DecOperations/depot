export default function AppLoading() {
  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-pulse">
      <div className="grid grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="glass rounded-xl h-28 bg-white/[0.03]" />
        ))}
      </div>
      <div className="glass rounded-xl h-48 bg-white/[0.03]" />
    </div>
  );
}
