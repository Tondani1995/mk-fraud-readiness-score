import { MkIcon } from '@/components/ui/MkIcon';

/** Shown briefly between public pages. It says what is happening and nothing more. */
export default function Loading() {
  return (
    <main className="mk-site grid min-h-screen place-items-center bg-white px-6">
      <div role="status" aria-live="polite" className="flex items-center gap-4 border-y border-mk-rule py-6 text-mk-navy">
        <MkIcon name="document" />
        <p className="text-base">Opening the page</p>
      </div>
    </main>
  );
}
