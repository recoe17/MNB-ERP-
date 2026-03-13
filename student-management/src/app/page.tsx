import Image from "next/image";
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-primary-900/90 to-slate-900 flex flex-col items-center justify-center p-6">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDM0djItSDI0di0yaDEyem0wLTR2MkgyNHYtMmgxMnoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-40" />
      <div className="relative z-10 w-full max-w-md text-center">
        <div className="flex flex-col items-center mb-8">
          <div className="relative h-20 w-20 rounded-2xl bg-white/10 backdrop-blur-sm mb-6 overflow-hidden flex items-center justify-center">
            <Image src="/mnb-logo.jpeg" alt="MNB College" fill className="object-contain p-2" sizes="80px" />
          </div>
          <h1 className="text-4xl font-bold text-white">MNB School</h1>
          <p className="mt-2 text-lg text-slate-300">Management System</p>
          <p className="mt-4 text-slate-400 text-sm max-w-sm">
            Administration, Finance, Teacher & Parent portals in one platform.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <Link
            href="/sign-in"
            className="rounded-xl bg-primary-500 px-6 py-3.5 font-semibold text-white shadow-lg transition hover:bg-primary-600"
          >
            Sign In
          </Link>
          <Link
            href="/sign-up"
            className="rounded-xl border border-white/30 px-6 py-3.5 font-semibold text-white transition hover:bg-white/10"
          >
            Create Account
          </Link>
        </div>
      </div>
    </div>
  );
}
