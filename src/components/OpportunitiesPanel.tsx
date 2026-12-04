import { ExternalLink, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { OPPORTUNITIES, STAGE_METADATA } from "../data/careerData";
import { filterOpportunities, sanitizeExternalUrl } from "../lib/careerEngine";
import type {
  ApplicationStatus,
  OpportunityCategory,
  StudentProfileState,
} from "../types/career";

interface OpportunitiesPanelProps {
  student: StudentProfileState;
  onUpdateApplicationStatus: (
    opportunityId: string,
    status: ApplicationStatus | "none",
  ) => void;
}

const CATEGORIES: Array<"All" | OpportunityCategory> = [
  "All",
  "Hackathon",
  "Scholarship",
  "Internship",
  "Competition",
];

export function OpportunitiesPanel({
  student,
  onUpdateApplicationStatus,
}: OpportunitiesPanelProps) {
  const [stageOnly, setStageOnly] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState<"All" | OpportunityCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");

  const visibleOpportunities = useMemo(
    () =>
      filterOpportunities(OPPORTUNITIES, {
        stageFilter: stageOnly ? student.stage : "all",
        categoryFilter,
        searchQuery,
      }),
    [stageOnly, student.stage, categoryFilter, searchQuery],
  );

  return (
    <div className="space-y-8">
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <p className="text-xs font-medium text-slate-500">
          Blocks 5 & 7 · Discover Opportunities & Track Applications
        </p>
        <h1 className="mt-1 text-2xl font-semibold text-slate-900">
          Hackathons, Scholarships & Internships
        </h1>
        <p className="mt-1 text-sm text-slate-600 max-w-3xl">
          Filtered by your stage ({STAGE_METADATA[student.stage].label}) so you never miss deadlines or waste time on ineligible listings.
        </p>

        {/* Controls */}
        <div className="mt-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter opportunities by category"
            className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-md self-start"
          >
            {CATEGORIES.map((category) => {
              const active = categoryFilter === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategoryFilter(category)}
                  className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded transition-colors whitespace-nowrap ${
                    active
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={stageOnly}
                onChange={(e) => setStageOnly(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-blue-700"
              />
              <span>Eligible for {STAGE_METADATA[student.stage].shortLabel} only</span>
            </label>

            <div className="relative">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="opportunity-search" className="sr-only">
                Search opportunities
              </label>
              <input
                id="opportunity-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title or organizer..."
                className="pl-9 pr-3 py-2 min-h-[40px] w-full sm:w-64 text-sm bg-white border border-slate-300 rounded-md text-slate-900"
              />
            </div>
          </div>
        </div>
      </section>

      {visibleOpportunities.length === 0 ? (
        <section className="bg-white border border-slate-200 rounded-lg p-8 text-center space-y-3">
          <p className="text-base font-medium text-slate-900">
            No opportunities match your current filters.
          </p>
          <p className="text-sm text-slate-600">
            Try switching off stage-only filtering or clearing the search query to inspect upcoming programs across all stages.
          </p>
          <button
            type="button"
            onClick={() => {
              setStageOnly(false);
              setCategoryFilter("All");
              setSearchQuery("");
            }}
            className="px-4 py-2 min-h-[40px] text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md"
          >
            Reset Filters
          </button>
        </section>
      ) : (
        <section aria-label="Matching opportunities" className="space-y-3">
          <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
            {visibleOpportunities.map((opp) => {
              const currentStatus = student.applications[opp.id] ?? "none";
              const safeUrl = sanitizeExternalUrl(opp.url);
              const urgencyLabel =
                opp.daysLeft <= 7
                  ? `Urgent: ${opp.daysLeft}d left`
                  : `${opp.daysLeft}d left`;

              return (
                <article
                  key={opp.id}
                  className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span>{opp.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{opp.organizer}</span>
                      <span aria-hidden="true">·</span>
                      <span>{opp.mode}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`font-mono tabular-nums font-medium ${
                          opp.daysLeft <= 7 ? "text-amber-700" : "text-slate-600"
                        }`}
                      >
                        {urgencyLabel} (Due {opp.deadlineDate})
                      </span>
                    </div>

                    <h2 className="text-base font-semibold text-slate-900">
                      {safeUrl ? (
                        <a
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 hover:text-blue-700 hover:underline"
                        >
                          <span>{opp.title}</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        </a>
                      ) : (
                        opp.title
                      )}
                    </h2>

                    <p className="text-sm text-slate-600">{opp.eligibilityNote}</p>
                    <p className="text-xs text-slate-700">
                      <span className="font-medium">Action Tip:</span> {opp.actionTip}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <label htmlFor={`status-${opp.id}`} className="text-xs font-medium text-slate-600">
                      Pipeline:
                    </label>
                    <select
                      id={`status-${opp.id}`}
                      value={currentStatus}
                      onChange={(e) =>
                        onUpdateApplicationStatus(
                          opp.id,
                          e.target.value as ApplicationStatus | "none",
                        )
                      }
                      className="min-h-[40px] px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-md text-slate-900"
                    >
                      <option value="none">Not Tracked</option>
                      <option value="saved">Saved</option>
                      <option value="preparing">Preparing</option>
                      <option value="applied">Applied</option>
                      <option value="selected">Selected</option>
                    </select>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
