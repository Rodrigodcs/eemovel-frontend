export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-900">EEmovel</h1>
        </div>
      </header>
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="text-center">
          <p className="text-4xl font-semibold text-gray-800">MAP</p>
        </div>
      </main>
    </div>
  );
}
