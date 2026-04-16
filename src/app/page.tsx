import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-6">
      <h1 className="text-4xl font-bold tracking-widest">ぷよぷよ</h1>
      <p className="text-gray-400">Next.js 16 + React 19 + Tailwind v4</p>
      <Link
        href="/puyo"
        className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-lg font-semibold transition-colors"
      >
        ゲームスタート
      </Link>
    </main>
  );
}
