"use client";

import { useActionState, useState } from "react";

import type { SchoolActionState } from "./actions";
import { suggestSlug } from "./schemas";

type UniversityFormProps = {
  action: (
    prev: SchoolActionState,
    formData: FormData,
  ) => Promise<SchoolActionState>;
  initial?: {
    name: string;
    short_name: string;
    slug: string;
  };
  submitLabel: string;
  suggestSlugFromName?: boolean;
};

export function UniversityForm({
  action,
  initial,
  submitLabel,
  suggestSlugFromName = false,
}: UniversityFormProps) {
  const [state, formAction, pending] = useActionState(action, {});
  const [name, setName] = useState(initial?.name ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(initial?.slug));

  return (
    <form action={formAction}>
      {state.error ? <p role="alert">{state.error}</p> : null}

      <p>
        <label htmlFor="name">Name</label>
        <br />
        <input
          id="name"
          name="name"
          required
          maxLength={120}
          value={name}
          onChange={(event) => {
            const nextName = event.target.value;
            setName(nextName);
            if (suggestSlugFromName && !slugTouched) {
              setSlug(suggestSlug(nextName));
            }
          }}
        />
      </p>

      <p>
        <label htmlFor="short_name">Short name</label>
        <br />
        <input
          id="short_name"
          name="short_name"
          required
          maxLength={30}
          defaultValue={initial?.short_name ?? ""}
        />
      </p>

      <p>
        <label htmlFor="slug">Slug</label>
        <br />
        <input
          id="slug"
          name="slug"
          required
          maxLength={80}
          value={slug}
          onChange={(event) => {
            setSlugTouched(true);
            setSlug(event.target.value);
          }}
        />
      </p>

      <button type="submit" disabled={pending}>
        {pending ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
