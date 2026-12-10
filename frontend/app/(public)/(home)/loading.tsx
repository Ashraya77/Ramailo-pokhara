import { Skeleton } from "@/components/ui/skeleton";

export default function PublicLoading() {
  return (
    <>
      <div aria-hidden="true" className="h-12 border-b border-border bg-background" />
      <div className="public-container front-page py-5 md:py-7" aria-busy="true" aria-label="समाचार लोड हुँदैछ">
        <div className="front-lead">
          <Skeleton className="aspect-video animate-none rounded-none" />
          <Skeleton className="mt-4 h-12 w-4/5 animate-none rounded-none" />
        </div>
        <div className="front-support"><Skeleton className="h-24 animate-none rounded-none" /></div>
        <div className="front-latest"><Skeleton className="h-20 animate-none rounded-none" /></div>
      </div>
    </>
  );
}
