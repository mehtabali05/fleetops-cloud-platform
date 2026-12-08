export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F8FC] p-6">
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-white p-10 text-center shadow-xl ring-1 ring-slate-100">
        {/* Decorative Blobs */}
        <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-[#63BFD3]/20 blur-3xl" />
        <div className="absolute -right-10 -bottom-10 h-40 w-40 rounded-full bg-[#F5B27D]/20 blur-3xl" />

        {/* 404 Text */}
        <h1 className="text-9xl font-bold text-[#63BFD3] opacity-20">404</h1>
        
        <div className="relative -mt-12">
          <h2 className="text-2xl font-bold text-slate-800">Page Not Found</h2>
          <p className="mt-3 text-slate-500">
            The page you are looking for doesn't exist or has been moved.
          </p>

          <a
            href="/"
            className="mt-8 inline-block rounded-xl bg-[#63BFD3] px-8 py-3 font-semibold text-white shadow-lg shadow-[#63BFD3]/30 transition hover:bg-[#4FAAC0]"
          >
            Back to Home
          </a>
        </div>
      </div>
    </div>
  );
}
