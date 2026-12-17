import { SplitHeading } from "@/components/motion/SplitHeading";
import { Reveal } from "@/components/motion/Reveal";

type Props = { index: string; label: string; lines: string[]; lede?: string; id?: string };

/** Section opener: an index + label rule, a split headline, optional lede on the right. */
export function SectionHead({ index, label, lines, lede, id }: Props) {
  return (
    <div className="mb-14 lg:mb-24">
      <div className="mb-8 flex items-center gap-4 border-t hairline pt-4 sm:mb-10">
        <span className="annot">{index}</span>
        <span className="annot opacity-70">{label}</span>
      </div>
      <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
        <SplitHeading id={id} lines={lines} className="h2 lg:col-span-7" as="h2" />
        {lede ? (
          <Reveal className="lg:col-span-4 lg:col-start-9">
            <p className="lede !text-base sm:!text-lg">{lede}</p>
          </Reveal>
        ) : null}
      </div>
    </div>
  );
}
