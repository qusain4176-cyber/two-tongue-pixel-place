
import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Mic2,
  Search,
  RotateCcw,
  BookOpen,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

type Lecture = {
  id: string;
  title: string;
  speaker: string;
  date: string;
  photo: string;
};

const ITEMS_PER_PAGE = 9;

export function LectureList() {
  const [lectures, setLectures] = useState<Lecture[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchText, setSearchText] = useState("");
  const [speaker, setSpeaker] = useState("");
  const [appliedText, setAppliedText] = useState("");
  const [appliedSpeaker, setAppliedSpeaker] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // Load all published lectures from Supabase
  useEffect(() => {
    async function loadLectures() {
      setLoading(true);
      setError("");

      try {
        const { data, error } = await supabase
          .from("lectures")
          .select(
            "id, maulana_name, maulana_photo, topic, lecture_date"
          )
          .eq("published", true)
          .order("lecture_date", { ascending: false });

        if (error) {
          throw error;
        }

        const databaseLectures: Lecture[] = (data ?? []).map((item) => ({
          id: item.id,
          title: item.topic || "Untitled Lecture",
          speaker: item.maulana_name || "Speaker",
          date: item.lecture_date,
          photo: item.maulana_photo || "",
        }));

        setLectures(databaseLectures);
      } catch (err) {
        console.error("Error loading lectures:", err);
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load lectures."
        );
      } finally {
        setLoading(false);
      }
    }

    loadLectures();
  }, []);

  const speakers = useMemo(
    () =>
      [...new Set(lectures.map((lecture) => lecture.speaker))].sort(),
    [lectures]
  );

  const filteredLectures = useMemo(() => {
    const text = appliedText.trim().toLowerCase();

    return lectures.filter((lecture) => {
      const matchesText =
        !text ||
        lecture.title.toLowerCase().includes(text) ||
        lecture.speaker.toLowerCase().includes(text);

      const matchesSpeaker =
        !appliedSpeaker || lecture.speaker === appliedSpeaker;

      return matchesText && matchesSpeaker;
    });
  }, [lectures, appliedText, appliedSpeaker]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredLectures.length / ITEMS_PER_PAGE)
  );

  const visibleLectures = filteredLectures.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  function handleSearch() {
    setAppliedText(searchText);
    setAppliedSpeaker(speaker);
    setCurrentPage(1);
  }

  function handleReset() {
    setSearchText("");
    setSpeaker("");
    setAppliedText("");
    setAppliedSpeaker("");
    setCurrentPage(1);
  }

  return (
    <div className="mt-10 w-full">
      {/* Search and Filter */}
      <div className="mb-6 flex flex-col gap-3 rounded-sm border border-border bg-card p-4 sm:flex-row sm:flex-wrap sm:items-center">
        <input
          type="search"
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") handleSearch();
          }}
          placeholder="Search by lecture or speaker..."
          aria-label="Search lectures"
          className="h-10 min-w-0 flex-1 border border-border bg-background px-3 text-sm outline-none focus:border-teal sm:max-w-56"
        />

        <select
          value={speaker}
          onChange={(event) => setSpeaker(event.target.value)}
          aria-label="Search by speaker"
          className="h-10 min-w-0 flex-1 border border-border bg-background px-3 text-sm outline-none focus:border-teal sm:max-w-64"
        >
          <option value="">--- Search by speaker ---</option>
          {speakers.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={handleSearch}
          className="inline-flex h-10 items-center justify-center gap-2 bg-teal px-5 text-sm font-semibold text-white transition hover:opacity-90"
        >
          <Search className="size-4" />
          Search
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex h-10 items-center justify-center gap-2 border border-border bg-background px-4 text-sm font-medium text-foreground transition hover:bg-pearl"
        >
          <RotateCcw className="size-4" />
          Reset
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex min-h-64 items-center justify-center text-sm text-muted-foreground">
          Loading lectures...
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="border border-red-200 bg-red-50 px-5 py-6 text-center">
          <p className="font-semibold text-red-700">
            Unable to load lectures
          </p>
          <p className="mt-2 text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* Lecture Cards */}
      {!loading && !error && (
        <>
          {visibleLectures.length > 0 ? (
            <>
              <div className="grid grid-cols-1 gap-x-6 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
                {visibleLectures.map((lecture) => (
                  <article
                    key={lecture.id}
                    className="flex min-w-0 gap-3 border-b border-border pb-5"
                  >
                    <div className="size-28 shrink-0 overflow-hidden bg-pearl sm:size-32">
                      {lecture.photo ? (
                        <img
                          src={lecture.photo}
                          alt={lecture.speaker}
                          loading="lazy"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                          className="size-full object-cover"
                        />
                      ) : (
                        <div className="flex size-full items-center justify-center text-teal">
                          <BookOpen className="size-9" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 pt-2">
                      <h2 className="text-sm font-semibold leading-6 text-teal">
                        {lecture.title}
                      </h2>

                      <p className="mt-2 flex items-start gap-1.5 text-xs leading-5 text-foreground/80">
                        <CalendarDays className="mt-0.5 size-4 shrink-0" />
                        {new Intl.DateTimeFormat("en-PK", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        }).format(
                          new Date(`${lecture.date}T12:00:00`)
                        )}
                      </p>

                      <p className="mt-1 flex items-start gap-1.5 text-xs leading-5 text-foreground/80">
                        <Mic2 className="mt-0.5 size-4 shrink-0" />
                        <span>{lecture.speaker}</span>
                      </p>
                    </div>
                  </article>
                ))}
              </div>

              {/* Pagination */}
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() =>
                    setCurrentPage((page) => page - 1)
                  }
                  className="border border-border px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <span className="text-sm text-muted-foreground">
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() =>
                    setCurrentPage((page) => page + 1)
                  }
                  className="border border-border px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </>
          ) : (
            <div className="flex min-h-64 flex-col items-center justify-center border border-dashed border-border bg-pearl/40 px-5 py-10 text-center">
              <span className="mb-4 flex size-14 items-center justify-center rounded-full bg-teal/10 text-teal">
                <BookOpen className="size-7" />
              </span>

              <h2 className="font-display text-lg font-semibold text-deep">
                {appliedText || appliedSpeaker
                  ? "No Matching Lectures Found"
                  : "No Lectures Available"}
              </h2>

              <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                {appliedText || appliedSpeaker
                  ? "Try another search term or select a different speaker."
                  : "Published lectures will appear here as soon as they are available."}
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
