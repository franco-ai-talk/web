"use client";

import { useCallback, useEffect, useState } from "react";
import { createFlag, deleteFlag, getApiBaseUrl, listFlags, updateFlag } from "@/lib/api";
import { environmentLabel, formatRelativeDays, slugifyFlagKey } from "@/lib/format";
import type { FeatureFlag, FlagEnvironment } from "@/lib/types";

const ENV_STYLES: Record<FlagEnvironment, string> = {
  production: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
  staging: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  development: "bg-sky-50 text-sky-700 ring-1 ring-sky-200",
};

const ENV_TABS: Array<{ label: string; value: FlagEnvironment | "all" }> = [
  { label: "All Environments", value: "all" },
  { label: "Production", value: "production" },
  { label: "Staging", value: "staging" },
  { label: "Development", value: "development" },
];

export function FlagsConsole() {
  const [flags, setFlags] = useState<FeatureFlag[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [originLabel, setOriginLabel] = useState(
    process.env.NEXT_PUBLIC_WORKTREE_SLUG ?? "feat-stale-flag-filters",
  );
  const [envFilter, setEnvFilter] = useState<FlagEnvironment | "all">("all");
  const [staleOnly, setStaleOnly] = useState(false);
  const [showCreate, setShowCreate] = useState(false);

  const [newName, setNewName] = useState("");
  const [newKey, setNewKey] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newEnv, setNewEnv] = useState<FlagEnvironment>("staging");
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      const items = await listFlags({
        env: envFilter === "all" ? undefined : envFilter,
        stale: staleOnly,
      });
      setFlags(items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load flags.");
    } finally {
      setLoading(false);
    }
  }, [envFilter, staleOnly]);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.host) {
      setOriginLabel(window.location.host);
    }
    void load();
  }, [load]);

  async function handleToggle(flag: FeatureFlag) {
    setError(null);
    try {
      const updated = await updateFlag(flag.id, { enabled: !flag.enabled });
      setFlags((prev) =>
        prev.map((item) => (item.id === flag.id ? { ...item, ...updated } : item)),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to toggle flag.");
    }
  }

  async function handleDelete(flag: FeatureFlag) {
    setError(null);
    try {
      await deleteFlag(flag.id);
      setFlags((prev) => prev.filter((item) => item.id !== flag.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete flag.");
    }
  }

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const created = await createFlag({
        name: newName,
        key: newKey || slugifyFlagKey(newName),
        description: newDescription,
        environment: newEnv,
        enabled: false,
      });
      setFlags((prev) => [...prev, created].sort((a, b) => a.key.localeCompare(b.key)));
      setNewName("");
      setNewKey("");
      setNewDescription("");
      setNewEnv("staging");
      setShowCreate(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create flag.");
    } finally {
      setSubmitting(false);
    }
  }

  const enabledCount = flags.filter((f) => f.enabled).length;
  const staleCount = flags.filter((f) => f.stale).length;
  const prodCount = flags.filter((f) => f.environment === "production").length;

  return (
    <div className="min-h-screen">
      <header className="border-b border-amber-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500 font-mono text-sm font-bold text-white">
              FL
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-lg font-semibold tracking-tight text-slate-900">Flagship</h1>
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 font-mono text-xs font-medium text-amber-800 ring-1 ring-amber-300">
                  {originLabel}
                </span>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                  PR #48 · Env &amp; Stale Filters
                </span>
              </div>
              <p className="text-xs text-slate-500">
                API: <span className="font-mono">{getApiBaseUrl()}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => void load()}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Refresh
            </button>
            <button
              type="button"
              onClick={() => setShowCreate((prev) => !prev)}
              className="rounded-lg bg-amber-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-amber-700"
            >
              {showCreate ? "Close" : "+ New Flag"}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        <section className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Visible Flags
            </p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">{flags.length}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Enabled</p>
            <p className="mt-1 text-2xl font-semibold text-emerald-600">{enabledCount}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Production
            </p>
            <p className="mt-1 text-2xl font-semibold text-rose-600">{prodCount}</p>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-amber-700">
              Stale (&gt;30d)
            </p>
            <p className="mt-1 text-2xl font-semibold text-amber-700">{staleCount}</p>
          </div>
        </section>

        <section className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {ENV_TABS.map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setEnvFilter(tab.value)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  envFilter === tab.value
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-amber-800">
            <input
              type="checkbox"
              checked={staleOnly}
              onChange={(e) => setStaleOnly(e.target.checked)}
              className="h-4 w-4 rounded border-amber-300 accent-amber-600"
            />
            Stale flags only (&gt;30d untouched)
          </label>
        </section>

        {showCreate && (
          <form
            onSubmit={handleCreate}
            className="mb-6 rounded-xl border border-amber-200 bg-white p-5 shadow-xs"
          >
            <h2 className="mb-4 text-sm font-semibold text-slate-900">Create Feature Flag</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  className="mb-1 block text-xs font-medium text-slate-600"
                  htmlFor="flag-name"
                >
                  Name
                </label>
                <input
                  id="flag-name"
                  required
                  value={newName}
                  onChange={(e) => {
                    setNewName(e.target.value);
                    if (!newKey) setNewKey(slugifyFlagKey(e.target.value));
                  }}
                  placeholder="Instant Search"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600" htmlFor="flag-key">
                  Key
                </label>
                <input
                  id="flag-key"
                  required
                  value={newKey}
                  onChange={(e) => setNewKey(slugifyFlagKey(e.target.value))}
                  placeholder="instant-search"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600" htmlFor="flag-env">
                  Environment
                </label>
                <select
                  id="flag-env"
                  value={newEnv}
                  onChange={(e) => setNewEnv(e.target.value as FlagEnvironment)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  <option value="development">Development</option>
                  <option value="staging">Staging</option>
                  <option value="production">Production</option>
                </select>
              </div>
            </div>
            <div className="mt-4">
              <label className="mb-1 block text-xs font-medium text-slate-600" htmlFor="flag-desc">
                Description
              </label>
              <input
                id="flag-desc"
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="What does this flag control?"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-50"
              >
                {submitting ? "Creating..." : "Create Flag"}
              </button>
            </div>
          </form>
        )}

        {error && (
          <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="border-b border-slate-200 bg-slate-50/70 px-5 py-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              Feature Flags
            </h2>
          </div>

          {loading ? (
            <div className="px-6 py-12 text-center text-sm text-slate-500">Loading flags...</div>
          ) : flags.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-slate-500">
              No feature flags match the active filters.
            </div>
          ) : (
            <ul className="divide-y divide-slate-200">
              {flags.map((flag) => (
                <li
                  key={flag.id}
                  className="flex flex-col gap-4 px-5 py-4 transition-colors hover:bg-slate-50/60 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-slate-900">{flag.name}</span>
                      <code className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-700">
                        {flag.key}
                      </code>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${ENV_STYLES[flag.environment]}`}
                      >
                        {environmentLabel(flag.environment)}
                      </span>
                      {flag.stale && (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-amber-300">
                          Stale · Candidate for cleanup
                        </span>
                      )}
                    </div>
                    {flag.description && (
                      <p className="mt-1 text-sm text-slate-600">{flag.description}</p>
                    )}
                    <p className="mt-1 text-xs text-slate-400">
                      Updated {formatRelativeDays(flag.updatedAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={flag.enabled}
                      aria-label={`Toggle ${flag.name}`}
                      onClick={() => void handleToggle(flag)}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                        flag.enabled ? "bg-emerald-500" : "bg-slate-300"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                          flag.enabled ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleDelete(flag)}
                      className="rounded-md px-2 py-1 text-xs font-medium text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
