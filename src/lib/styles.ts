// Shared Tailwind compositions keep repeated layout and control styles consistent.
export const pageShell = "page-shell mx-auto w-[min(720px,calc(100%_-_96px))] narrow:w-[min(720px,calc(100%_-_64px))] tablet:w-[min(720px,calc(100%_-_48px))] mobile:w-[calc(100%_-_40px)] print:w-full";
export const sectionSpacing = "section py-[54px] mobile:py-[34px] print:py-6";
export const sectionHeading = "section-title mb-7 flex items-center gap-4 text-[18px] font-medium tracking-[-0.01em] after:ml-3 after:h-px after:flex-1 after:bg-line after:content-['']";
export const sectionNumber = "font-pixel text-[14px] leading-none font-normal text-muted";
export const preferenceControl = "grid size-8 basis-8 shrink-0 place-items-center rounded-[7px] border border-transparent bg-transparent p-0 text-muted transition-colors duration-[140ms] ease-[ease] hover:bg-active-surface hover:text-ink aria-pressed:text-focus tablet:size-11 tablet:basis-11 [&_svg]:size-[13px] [&_svg]:[stroke-width:1.7] tablet:[&_svg]:size-[14px]";
