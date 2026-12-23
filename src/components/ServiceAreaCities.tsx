"use client";

import Link from "next/link";
import { useState } from "react";
import { cities, moreCities } from "@/lib/site";
import { cityHref } from "@/lib/cities";

/**
 * Chips for the "Do you serve my area?" section. The 10 focus cities render in the initial HTML
 * and link to their live pages; the "+N more" chip reveals additional coverage-only towns.
 */
export function ServiceAreaCities() {
  const [open, setOpen] = useState(false);

  return (
    <ul id="service-area-cities" className="flex flex-wrap gap-2 lg:mt-3">
      {cities.map((c) => {
        const href = cityHref(c);
        return (
          <li key={c}>
            {href ? (
              <Link
                href={href}
                className="chip !border-black !text-black transition-colors hover:!bg-black hover:!text-white"
              >
                {c}
              </Link>
            ) : (
              <span className="chip !border-black !text-black">{c}</span>
            )}
          </li>
        );
      })}
      {open &&
        moreCities.map((c) => {
          const href = cityHref(c);
          return (
            <li key={c} className="rise">
              {href ? (
                <Link
                  href={href}
                  className="chip !border-black !text-black transition-colors hover:!bg-black hover:!text-white"
                >
                  {c}
                </Link>
              ) : (
                <span className="chip !border-black !text-black">{c}</span>
              )}
            </li>
          );
        })}
      <li>
        <button
          type="button"
          data-track="cities_toggle"
          data-track-label={open ? "Show fewer cities" : "Show more cities"}
          aria-expanded={open}
          aria-controls="service-area-cities"
          onClick={() => setOpen((v) => !v)}
          className="chip !border-black !bg-black !text-white"
        >
          {open ? "− Show fewer" : `+${moreCities.length} more`}
        </button>
      </li>
    </ul>
  );
}
