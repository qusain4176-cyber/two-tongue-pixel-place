
import { createFileRoute } from "@tanstack/react-router";

import { SocietySitePage } from "@/components/society-site";
import { societySections } from "@/lib/society-sections";
import { societyHead } from "@/lib/society-seo";

function ArticlesPage() {
  return (
    <div className="min-h-screen">
      {/* Aaj Ki Baat Banner */}
      <div className="w-full border-b border-gray-200 bg-white px-4 py-4">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-2 text-center sm:justify-center">
          <span className="text-lg font-bold text-purple-800 sm:text-xl">
            آج کی بات:
          </span>

          <p
            dir="rtl"
            lang="ur"
            className="text-lg font-semibold leading-relaxed text-green-700 sm:text-xl"
          >
            بڑھاپے سے پہلے جوانی اور بیماری سے پہلے صحت سے فائدہ اٹھاؤ۔
          </p>
        </div>
      </div>

      {/* Articles Section */}
      <SocietySitePage section={societySections[0]} />
    </div>
  );
}

export const Route = createFileRoute("/articles")({
  head: () =>
    societyHead("ARTICLES", "Articles section of Al Mehdi Educational Society."),
  component: ArticlesPage,
});
