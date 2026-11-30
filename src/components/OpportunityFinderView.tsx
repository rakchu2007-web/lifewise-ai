import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Circle,
  Info,
  Search,
} from "lucide-react";
import {
  DEFAULT_OPPORTUNITY_CATEGORIES,
  DEFAULT_PREPARATION_CHECKLIST,
  SAMPLE_LEARNING_RESOURCES,
} from "../data/sampleOpportunities";
import type { ChecklistItem, JourneyState } from "../types/journey";

interface OpportunityFinderViewProps {
  state: JourneyState;
  onToggleChecklistItem: (itemId: string) => void;
}

type FilterTab = "all" | "resources" | "categories" | "checklist";

export function OpportunityFinderView({
  state,
  onToggleChecklistItem,
}: OpportunityFinderViewProps) {
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [localFallbackChecklist, setLocalFallbackChecklist] = useState<
    ChecklistItem[]
  >(DEFAULT_PREPARATION_CHECKLIST);

  const opportunityCategories =
    state.roadmap && state.roadmap.opportunityCategories.length > 0
      ? [
          ...state.roadmap.opportunityCategories,
          ...DEFAULT_OPPORTUNITY_CATEGORIES.filter(
            (def) =>
              !state.roadmap!.opportunityCategories.some(
                (custom) => custom.category === def.category
              )
          ).slice(0, 2),
        ]
      : DEFAULT_OPPORTUNITY_CATEGORIES;

  const checklist =
    state.roadmap && state.roadmap.preparationChecklist.length > 0
      ? state.roadmap.preparationChecklist
      : localFallbackChecklist;

  const handleToggleChecklist = (id: string) => {
    if (state.roadmap && state.roadmap.preparationChecklist.length > 0) {
      onToggleChecklistItem(id);
    } else {
      setLocalFallbackChecklist((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, completed: !item.completed } : item
        )
      );
    }
  };

  const query = searchQuery.trim().toLowerCase();

  const filteredResources = useMemo(() => {
    if (!query) return SAMPLE_LEARNING_RESOURCES;
    return SAMPLE_LEARNING_RESOURCES.filter(
      (r) =>
        r.title.toLowerCase().includes(query) ||
        r.track.toLowerCase().includes(query) ||
        r.summary.toLowerCase().includes(query) ||
        r.deviceFriendly.toLowerCase().includes(query)
    );
  }, [query]);

  const filteredCategories = useMemo(() => {
    if (!query) return opportunityCategories;
    return opportunityCategories.filter(
      (c) =>
        c.category.toLowerCase().includes(query) ||
        c.typicalRoles.some((role) => role.toLowerCase().includes(query)) ||
        c.entrySkills.some((sk) => sk.toLowerCase().includes(query))
    );
  }, [opportunityCategories, query]);

  const filteredChecklist = useMemo(() => {
    if (!query) return checklist;
    return checklist.filter(
      (item) =>
        item.task.toLowerCase().includes(query) ||
        item.group.toLowerCase().includes(query) ||
        item.tip.toLowerCase().includes(query)
    );
  }, [checklist, query]);

  const completedCount = checklist.filter((c) => c.completed).length;

  return (
    <div className="space-y-6">
      {/* Honest Sample Data Disclosure & Search Controls */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
              Opportunity &amp; Resource Finder
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Skills to learn, internship &amp; entry-level job categories, and application
              preparation checklists.
            </p>
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search skills, roles, or tasks..."
              aria-label="Search opportunities, learning resources, and checklist items"
              className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white py-2 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-[#F7F8FA] p-3.5 text-xs leading-relaxed text-slate-600">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
          <p>
            <span className="font-semibold text-slate-800">Sample Demonstration Data:</span>{" "}
            Resources and job categories shown here are curated educational guidance templates.
            LIFEWISE AI never fabricates live job openings, official government schemes, or
            application deadlines — always verify dates and eligibility on official portals.
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 p-1">
          {(
            [
              { id: "all", label: "All Sections" },
              { id: "categories", label: "Internship & Job Categories" },
              { id: "resources", label: "Skills & Sample Resources" },
              { id: "checklist", label: `Prep Checklist (${completedCount}/${checklist.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {/* 1. Internship & Entry-Level Job Categories */}
      {(activeTab === "all" || activeTab === "categories") && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Internship &amp; Entry-Level Job Categories
            </h2>
            <span className="text-xs text-slate-500">
              {state.roadmap
                ? `Personalized for ${state.roadmap.targetRole} + general fresher tracks`
                : "Sample categories for Indian college students & fresh graduates"}
            </span>
          </div>

          {filteredCategories.length === 0 ? (
            <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
              No opportunity categories match “{searchQuery}”.
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredCategories.map((cat) => (
                <article
                  key={cat.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <div>
                    <p className="text-xs text-slate-500">Sample Opportunity Category</p>
                    <h3 className="mt-1 font-display text-base font-semibold text-slate-900">
                      {cat.category}
                    </h3>

                    <div className="mt-3 space-y-2.5 text-xs">
                      <div>
                        <span className="font-semibold text-slate-700">Typical Entry Roles: </span>
                        <span className="text-slate-600">{cat.typicalRoles.join(" · ")}</span>
                      </div>
                      <div>
                        <span className="font-semibold text-slate-700">Skills Expected: </span>
                        <span className="text-slate-600">{cat.entrySkills.join(" · ")}</span>
                      </div>
                      <div>
                        <span className="font-semibold text-slate-700">Where to Check: </span>
                        <span className="text-slate-600">{cat.whereToLook}</span>
                      </div>
                    </div>
                  </div>

                  <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
                    {cat.sampleGuidanceNote}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 2. Skills & Suggested Learning Resources (Sample Data) */}
      {(activeTab === "all" || activeTab === "resources") && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Suggested Learning Tracks (Sample Resources)
            </h2>
            <span className="text-xs text-slate-500">
              Prioritizing free, low-bandwidth &amp; regional-friendly study options
            </span>
          </div>

          {filteredResources.length === 0 ? (
            <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
              No learning resources match “{searchQuery}”.
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredResources.map((res) => (
                <article
                  key={res.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <div>
                    <p className="text-xs text-slate-500">
                      {res.track} · {res.cost}
                    </p>
                    <h3 className="mt-1.5 font-display text-base font-semibold text-slate-900">
                      {res.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {res.summary}
                    </p>
                  </div>

                  <div className="mt-4 space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-500">
                    <p>
                      <span className="font-medium text-slate-700">Source type:</span> {res.provider}
                    </p>
                    <p>
                      <span className="font-medium text-slate-700">Device access:</span>{" "}
                      {res.deviceFriendly}
                    </p>
                    <p>
                      <span className="font-medium text-slate-700">Languages:</span> {res.languages}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 3. Application Preparation Checklist */}
      {(activeTab === "all" || activeTab === "checklist") && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex flex-col justify-between gap-2 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Application Preparation Checklist
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Complete these fundamentals before applying so every application counts.
              </p>
            </div>
            <span className="font-mono-tabular text-xs font-semibold text-teal-800">
              {completedCount} of {checklist.length} ready
            </span>
          </div>

          {filteredChecklist.length === 0 ? (
            <p className="py-6 text-sm text-slate-500">
              No checklist items match “{searchQuery}”.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {filteredChecklist.map((item) => (
                <li key={item.id} className="py-4 first:pt-4 last:pb-1">
                  <button
                    type="button"
                    onClick={() => handleToggleChecklist(item.id)}
                    className="flex w-full items-start gap-3.5 text-left"
                  >
                    <span className="mt-0.5 shrink-0 text-slate-400">
                      {item.completed ? (
                        <CheckCircle2 className="h-5 w-5 text-teal-700" />
                      ) : (
                        <Circle className="h-5 w-5" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-slate-500">{item.group}</p>
                      <p
                        className={`mt-0.5 text-sm font-medium ${
                          item.completed
                            ? "text-slate-400 line-through"
                            : "text-slate-900"
                        }`}
                      >
                        {item.task}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">{item.tip}</p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
