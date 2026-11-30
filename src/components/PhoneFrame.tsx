import type { ReactNode } from "react";

export default function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-sm rounded-[2rem] border-2 border-surface-2 bg-black p-2 shadow-[0_0_40px_rgba(255,46,136,.15)]">
      <div className="rounded-[1.6rem] bg-surface px-3 pb-4 pt-6">
        <div className="mx-auto mb-4 h-5 w-24 rounded-full bg-black" aria-hidden="true" />
        {children}
      </div>
    </div>
  );
}
