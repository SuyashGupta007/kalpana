export default function Loading() {
  return (
    <div className="min-h-screen bg-[#141414] flex flex-col items-center justify-center gap-4">
      <div className="w-12 h-12 nf-spinner" />
      <p className="text-xs uppercase tracking-[0.25em] text-[#b3b3b3]">
        Loading KALPANAFLIX
      </p>
    </div>
  );
}
