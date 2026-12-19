import { Head, usePage } from "@inertiajs/react";
import { AppLayout } from "@/Layouts/AppLayout";
import { TRUST_INFO } from "@/data/trust";
import { Reveal } from "@/Components/motion/Reveal";
import { ProgramsExplorer } from "@/Components/ProgramsExplorer";
import type { SharedPageProps } from "@/types/trust";

export default function ProgramsIndex() {
  const { props } = usePage<SharedPageProps>();
  const copy = props.siteSettings?.pages_copy?.programs;

  return (
    <AppLayout>
      <Head title="Programs & Seva Initiatives" />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <Reveal>
          <div className="max-w-3xl mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-primary">
              {copy?.kicker || "Religious & Charitable Activities"}
            </span>
            <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-bold text-maroon leading-tight">
              {copy?.heading || "Programs & Seva Initiatives"}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-muted leading-relaxed">
              {copy?.subtitle ||
                `Every activity conducted by ${TRUST_INFO.name} advances either sacred public worship at our Bareilly Dham or direct humanitarian care for local families.`}
            </p>
          </div>
        </Reveal>

        <ProgramsExplorer />
      </div>
    </AppLayout>
  );
}
