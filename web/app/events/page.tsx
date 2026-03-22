"use client";

import { useState, useEffect } from "react";

type Event = {
  id: string;
  title: string;
  date: string;
};

type User = {
  id: string;
  email: string;
};

function IconEye({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function IconSpinner({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}

function IconTrash({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M3 6h18" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <line x1="10" x2="10" y1="11" y2="17" />
      <line x1="14" x2="14" y1="11" y2="17" />
    </svg>
  );
}

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [titleError, setTitleError] = useState("");
  const [dateError, setDateError] = useState("");
  const [users, setUsers] = useState<User[]>([]);
  const [participantsEvent, setParticipantsEvent] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const [isAddingEvent, setIsAddingEvent] = useState(false);
  const [isDeletingEvent, setIsDeletingEvent] = useState(false);
  const [viewUsersLoadingId, setViewUsersLoadingId] = useState<string | null>(
    null
  );

  const fetchEvents = async () => {
    try {
      const res = await fetch("/api/events");
      const data = await res.json();
      setEvents(data);
    } catch (err) {
      console.error("Failed to fetch events", err);
    }
  };

  const createEvent = async () => {
    const trimmedTitle = title.trim();
    let invalid = false;
    if (!trimmedTitle) {
      setTitleError("Please enter a title.");
      invalid = true;
    } else {
      setTitleError("");
    }
    if (!date) {
      setDateError("Please select a date.");
      invalid = true;
    } else {
      setDateError("");
    }
    if (invalid) return;

    setIsAddingEvent(true);
    try {
      await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: trimmedTitle, date }),
      });
      setTitle("");
      setDate("");
      setTitleError("");
      setDateError("");
      await fetchEvents();
    } catch (err) {
      console.error("Failed to create event", err);
    } finally {
      setIsAddingEvent(false);
    }
  };

  const deleteEvent = async (id: string) => {
    setIsDeletingEvent(true);
    try {
      await fetch(`/api/events/${id}`, { method: "DELETE" });
      setDeleteTarget(null);
      if (participantsEvent?.id === id) {
        setParticipantsEvent(null);
        setUsers([]);
      }
      await fetchEvents();
    } catch (err) {
      console.error("Failed to delete event", err);
    } finally {
      setIsDeletingEvent(false);
    }
  };

  const getUsers = async (event: Event) => {
    setParticipantsEvent({ id: event.id, title: event.title });
    setViewUsersLoadingId(event.id);
    setUsers([]);
    try {
      const res = await fetch(`/api/events/${event.id}/users`);
      const text = await res.text();
      if (!text.trim()) {
        setUsers([]);
        return;
      }
      const data = JSON.parse(text) as User[];
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to get users", err);
      setUsers([]);
    } finally {
      setViewUsersLoadingId(null);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    if (!deleteTarget || isDeletingEvent) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDeleteTarget(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [deleteTarget, isDeletingEvent]);

  return (
    <div className="min-h-full flex-1 bg-gradient-to-b from-zinc-50 via-white to-zinc-100 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950">
      <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <header className="mb-8 sm:mb-10">
          <p className="text-sm font-medium uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Events
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl">
            Manage your events
          </h1>
          <p className="mt-2 max-w-xl text-base text-zinc-600 dark:text-zinc-400">
            Create sessions, see who&apos;s registered, and keep your schedule in one
            place.
          </p>
        </header>

        <section
          aria-labelledby="new-event-heading"
          className="rounded-2xl border border-zinc-200/80 bg-white/80 p-4 shadow-sm backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-900/80 sm:p-6"
        >
          <h2
            id="new-event-heading"
            className="text-sm font-semibold text-zinc-900 dark:text-zinc-100"
          >
            New event
          </h2>
          <div className="mt-4 flex flex-col gap-2">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-nowrap sm:items-end sm:gap-3">
              <label className="block min-w-0 flex-1 sm:min-w-[12rem]">
                <span className="mb-1.5 block text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  Title
                </span>
                <input
                  id="event-title"
                  type="text"
                  placeholder="e.g. Team Building"
                  value={title}
                  disabled={isAddingEvent}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    setTitleError("");
                  }}
                  aria-invalid={titleError ? true : undefined}
                  aria-describedby={titleError ? "event-title-error" : undefined}
                  className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-zinc-900 shadow-sm outline-none transition placeholder:text-zinc-400 focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 ${
                    titleError
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20 dark:border-red-500 dark:focus:border-red-400 dark:focus:ring-red-400/20"
                      : "border-zinc-200 focus:border-indigo-500 focus:ring-indigo-500/20 dark:border-zinc-700 dark:focus:border-indigo-400 dark:focus:ring-indigo-400/20"
                  }`}
                />
              </label>
              <label className="block w-full sm:w-auto sm:min-w-[11rem] sm:shrink-0">
                <span className="mb-1.5 block text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  Date
                </span>
                <input
                  id="event-date"
                  type="date"
                  value={date}
                  disabled={isAddingEvent}
                  onChange={(e) => {
                    setDate(e.target.value);
                    setDateError("");
                  }}
                  aria-invalid={dateError ? true : undefined}
                  aria-describedby={dateError ? "event-date-error" : undefined}
                  className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-zinc-900 shadow-sm outline-none transition disabled:cursor-not-allowed disabled:opacity-60 dark:[color-scheme:dark] ${
                    dateError
                      ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-red-500 dark:focus:border-red-400 dark:focus:ring-red-400/20"
                      : "border-zinc-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:focus:border-indigo-400 dark:focus:ring-indigo-400/20"
                  }`}
                />
              </label>
              <button
                type="button"
                onClick={createEvent}
                disabled={isAddingEvent}
                aria-busy={isAddingEvent}
                className="inline-flex w-full min-w-[10.5rem] items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 active:bg-indigo-700 disabled:pointer-events-none disabled:opacity-80 sm:mt-0 sm:w-auto sm:shrink-0 sm:self-end dark:bg-indigo-500 dark:hover:bg-indigo-400 dark:active:bg-indigo-600"
              >
                {isAddingEvent ? (
                  <>
                    <IconSpinner className="h-4 w-4 shrink-0 animate-spin" />
                    Adding…
                  </>
                ) : (
                  "Add event"
                )}
              </button>
            </div>
            <div className="flex flex-col gap-1 sm:flex-row sm:gap-3 sm:items-start">
              <div className="min-w-0 flex-1 sm:min-w-[12rem]">
                {titleError ? (
                  <p
                    id="event-title-error"
                    className="text-xs text-red-600 dark:text-red-400"
                    role="alert"
                  >
                    {titleError}
                  </p>
                ) : null}
              </div>
              <div className="w-full sm:w-auto sm:min-w-[11rem] sm:shrink-0">
                {dateError ? (
                  <p
                    id="event-date-error"
                    className="text-xs text-red-600 dark:text-red-400"
                    role="alert"
                  >
                    {dateError}
                  </p>
                ) : null}
              </div>
              <div
                className="hidden sm:flex sm:shrink-0 sm:justify-end"
                aria-hidden
              >
                <span className="invisible pointer-events-none select-none inline-flex min-w-[10.5rem] items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold whitespace-nowrap">
                  <IconSpinner className="h-4 w-4 shrink-0" />
                  Adding…
                </span>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="list-heading" className="mt-8 sm:mt-10">
          <div className="mb-4 flex items-end justify-between gap-4">
            <h2
              id="list-heading"
              className="text-lg font-semibold text-zinc-900 dark:text-zinc-100"
            >
              Upcoming
            </h2>
            <span className="text-sm tabular-nums text-zinc-500 dark:text-zinc-400">
              {events.length} {events.length === 1 ? "event" : "events"}
            </span>
          </div>

          {events.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-300 bg-zinc-50/50 px-6 py-12 text-center dark:border-zinc-700 dark:bg-zinc-900/30">
              <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                No events yet
              </p>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-500">
                Add a title and date above to create your first one.
              </p>
            </div>
          ) : (
            <ul className="space-y-3 sm:space-y-4">
              {events.map((event) => (
                <li key={event.id}>
                  <article className="flex flex-col gap-4 rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-sm transition hover:border-zinc-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900/90 dark:hover:border-zinc-700 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-base font-semibold text-zinc-900 dark:text-zinc-50 sm:text-lg">
                        {event.title}
                      </h3>
                      <time
                        dateTime={event.date}
                        className="mt-1 block text-sm text-zinc-500 dark:text-zinc-400"
                      >
                        {new Date(event.date).toLocaleDateString(undefined, {
                          weekday: "long",
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </time>
                    </div>
                    <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-shrink-0 sm:flex-row sm:gap-2">
                      <button
                        type="button"
                        onClick={() => getUsers(event)}
                        disabled={viewUsersLoadingId === event.id}
                        aria-busy={viewUsersLoadingId === event.id}
                        className="inline-flex min-h-11 min-w-[8.5rem] items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-800 shadow-sm transition hover:bg-zinc-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:pointer-events-none disabled:opacity-70 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700 sm:min-h-10"
                      >
                        {viewUsersLoadingId === event.id ? (
                          <>
                            <IconSpinner className="h-4 w-4 shrink-0 animate-spin" />
                            Loading…
                          </>
                        ) : (
                          <>
                            <IconEye className="h-4 w-4 shrink-0" />
                            View users
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDeleteTarget({ id: event.id, title: event.title })
                        }
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-red-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 active:bg-red-700 sm:min-h-10 dark:bg-red-600 dark:hover:bg-red-500"
                      >
                        <IconTrash className="h-4 w-4 shrink-0" />
                        Delete
                      </button>
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          )}
        </section>

        {participantsEvent && (
          <section
            aria-labelledby="participants-heading"
            className="mt-8 rounded-2xl border border-indigo-200/60 bg-indigo-50/50 p-4 sm:mt-10 sm:p-6 dark:border-indigo-900/50 dark:bg-indigo-950/40"
          >
            <h3
              id="participants-heading"
              className="text-sm font-semibold text-indigo-900 dark:text-indigo-200"
            >
              Participants
            </h3>
            <p className="mt-1 text-xs text-indigo-800/80 dark:text-indigo-300/80">
              {participantsEvent.title}
            </p>
            {viewUsersLoadingId === participantsEvent.id ? (
              <div
                className="mt-4 flex items-center gap-2 text-sm text-indigo-900/80 dark:text-indigo-200/80"
                role="status"
                aria-live="polite"
              >
                <IconSpinner className="h-5 w-5 shrink-0 animate-spin text-indigo-600 dark:text-indigo-400" />
                Loading participants…
              </div>
            ) : users.length === 0 ? (
              <p className="mt-4 text-sm text-indigo-900/70 dark:text-indigo-200/80">
                No users registered yet for this event.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-indigo-200/60 dark:divide-indigo-900/60">
                {users.map((u) => (
                  <li
                    key={u.id}
                    className="break-all py-2.5 text-sm text-indigo-950 first:pt-0 last:pb-0 dark:text-indigo-100"
                  >
                    {u.email}
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>

      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center"
          role="presentation"
        >
          <button
            type="button"
            className="absolute inset-0 bg-zinc-900/50 backdrop-blur-[2px] disabled:cursor-not-allowed dark:bg-black/60"
            aria-label="Close dialog"
            disabled={isDeletingEvent}
            onClick={() => !isDeletingEvent && setDeleteTarget(null)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-dialog-title"
            className="relative z-10 w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-700 dark:bg-zinc-900"
          >
            <h2
              id="delete-dialog-title"
              className="text-lg font-semibold text-zinc-900 dark:text-zinc-50"
            >
              Delete event?
            </h2>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              &ldquo;{deleteTarget.title}&rdquo; will be removed permanently. This
              cannot be undone.
            </p>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={isDeletingEvent}
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-800 shadow-sm transition hover:bg-zinc-50 disabled:pointer-events-none disabled:opacity-50 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700 sm:min-h-10"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => deleteEvent(deleteTarget.id)}
                disabled={isDeletingEvent}
                aria-busy={isDeletingEvent}
                className="inline-flex min-h-11 min-w-[8.5rem] items-center justify-center gap-2 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-red-500 disabled:pointer-events-none disabled:opacity-80 sm:min-h-10"
              >
                {isDeletingEvent ? (
                  <>
                    <IconSpinner className="h-4 w-4 shrink-0 animate-spin" />
                    Deleting…
                  </>
                ) : (
                  <>
                    <IconTrash className="h-4 w-4 shrink-0" />
                    Delete
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
