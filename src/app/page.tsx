import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10">
      <section className="rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-sm sm:p-10 dark:border-emerald-500/30 dark:bg-black">
        <div className="grid gap-8 md:grid-cols-[1.2fr,1.1fr] md:items-center">
          <div>
            <p className="inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium tracking-wide text-emerald-900 dark:bg-emerald-900 dark:text-emerald-100">
              Rwanda • Stays • Cars • Safaris
            </p>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-emerald-700 sm:text-5xl dark:text-emerald-300">
              Small bookings.
              <br />
              Big Rwanda trips.
            </h1>
            <p className="mt-4 text-sm leading-7 text-zinc-700 dark:text-zinc-200">
              TripRwanda is your all‑in‑one platform to book Kigali apartments,
              airport pickup and safari vehicles across Rwanda.
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/listings"
                className="inline-flex h-11 items-center justify-center rounded-xl bg-emerald-700 px-5 text-sm font-medium text-white hover:bg-emerald-800"
              >
                Browse apartments
              </Link>
              <Link
                href="/owner"
                className="inline-flex h-11 items-center justify-center rounded-xl border border-emerald-700/40 bg-white/70 px-5 text-sm font-medium text-emerald-900 hover:bg-white dark:border-emerald-400/60 dark:bg-transparent dark:text-emerald-100 dark:hover:bg-emerald-900/50"
              >
                List your property or car
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -right-6 -top-4 hidden h-20 w-20 rounded-3xl bg-emerald-500/40 blur-3xl sm:block" />
            <div className="relative overflow-hidden rounded-[2rem] border border-emerald-900/20 bg-emerald-900 shadow-xl dark:border-emerald-500/40">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/kigali-city-2.png"
                alt="Kigali city skyline"
                className="h-72 w-full object-cover sm:h-80"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4">
                <div className="text-xs font-medium uppercase tracking-wide text-emerald-200">
                  Kigali, Rwanda
                </div>
                <div className="mt-1 text-sm font-semibold text-white">
                  Short‑stay city apartments • Airport pickup • Safari trips
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-10 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-sm dark:border-white/15 dark:bg-zinc-950">
          <h2 className="text-base font-semibold text-emerald-900 dark:text-emerald-300">
            City apartments
          </h2>
          <p className="mt-2 text-sm leading-6 text-zinc-700 dark:text-zinc-300">
            Modern studios and 1–3 bedroom apartments in central Kigali for
            short business or leisure stays.
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-sm dark:border-white/15 dark:bg-zinc-950">
          <h2 className="text-base font-semibold text-emerald-900 dark:text-emerald-300">
            Family & group stays
          </h2>
          <p className="mt-2 text-sm leading-6 text-zinc-700 dark:text-zinc-300">
            Larger homes and serviced apartments close to shops, schools and
            places of worship.
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-sm dark:border-white/15 dark:bg-zinc-950">
          <h2 className="text-base font-semibold text-emerald-900 dark:text-emerald-300">
            Student hostels & longer stays
          </h2>
          <p className="mt-2 text-sm leading-6 text-zinc-700 dark:text-zinc-300">
            Shared rooms, bunk beds and extended‑stay apartments for people
            studying or working in Rwanda.
          </p>
        </div>
      </section>

      <section className="mt-10 rounded-3xl border border-emerald-900/10 bg-white p-6 sm:p-8 dark:border-emerald-500/30 dark:bg-zinc-950">
        <h2 className="text-xl font-semibold tracking-tight text-emerald-700 dark:text-emerald-300">
          How TripRwanda works
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <div className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-700 text-sm font-semibold text-white">
              1
            </div>
            <h3 className="mt-3 text-sm font-semibold text-emerald-950 dark:text-emerald-50">
              Search Kigali stays
            </h3>
            <p className="mt-2 text-sm text-emerald-900/80 dark:text-emerald-100/80">
              Filter by neighborhood, price and size to find apartments that fit
              your trip.
            </p>
          </div>
          <div>
            <div className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-700 text-sm font-semibold text-white">
              2
            </div>
            <h3 className="mt-3 text-sm font-semibold text-emerald-950 dark:text-emerald-50">
              View details & photos
            </h3>
            <p className="mt-2 text-sm text-emerald-900/80 dark:text-emerald-100/80">
              Each listing shows real photos, guest capacity, location and
              nightly rate.
            </p>
          </div>
          <div>
            <div className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-700 text-sm font-semibold text-white">
              3
            </div>
            <h3 className="mt-3 text-sm font-semibold text-emerald-950 dark:text-emerald-50">
              Book & pay securely
            </h3>
            <p className="mt-2 text-sm text-emerald-900/80 dark:text-emerald-100/80">
              Reserve your dates and complete payment—owners get a clear booking
              record instantly.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-10 rounded-3xl border border-emerald-900/10 bg-white p-6 sm:p-8 dark:border-white/15 dark:bg-zinc-950">
        <div className="flex flex-col gap-6 md:flex-row md:items-start">
          <div className="md:w-1/2">
            <h2 className="text-xl font-semibold tracking-tight text-emerald-950 dark:text-emerald-50">
              More than stays: TripRwanda services
            </h2>
            <p className="mt-3 text-sm leading-6 text-zinc-700 dark:text-zinc-300">
              Stand out from simple apartment sites. TripRwanda is designed to
              host your full Rwanda trip stack in one platform: accommodation,
              transport, and (soon) student housing.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-zinc-700 dark:text-zinc-300">
              <li>• Short-stay apartments for tourists, diaspora, and business.</li>
              <li>• Airport pickup cars and daily rentals across Kigali.</li>
              <li>• Safari-ready 4x4 vehicles with driver for Akagera and beyond.</li>
              <li>• Student hostels and longer-stay furnished rooms.</li>
            </ul>
          </div>
          <div className="grid gap-3 md:w-1/2 sm:grid-cols-2">
            <div className="overflow-hidden rounded-2xl border border-emerald-900/10 bg-zinc-100 dark:border-emerald-500/30 dark:bg-zinc-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/car-landcruiser.png"
                alt="Car ready for rental"
                className="h-32 w-full object-cover"
              />
              <div className="p-3">
                <div className="text-sm font-semibold text-emerald-950 dark:text-emerald-100">
                  Kigali car rentals
                </div>
                <p className="mt-1 text-xs text-zinc-700 dark:text-zinc-300">
                  List saloon cars and SUVs with daily or weekly pricing.
                </p>
              </div>
            </div>
            <div className="overflow-hidden rounded-2xl border border-emerald-900/10 bg-zinc-100 dark:border-emerald-500/30 dark:bg-zinc-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/car-safari-jeep.png"
                alt="Safari vehicle"
                className="h-32 w-full object-cover"
              />
              <div className="p-3">
                <div className="text-sm font-semibold text-emerald-950 dark:text-emerald-100">
                  Safari & group vehicles
                </div>
                <p className="mt-1 text-xs text-zinc-700 dark:text-zinc-300">
                  Showcase 4x4 safari cars and minibuses for national parks and group trips.
                </p>
              </div>
            </div>
            <div className="overflow-hidden rounded-2xl border border-emerald-900/10 bg-zinc-100 dark:border-emerald-500/30 dark:bg-zinc-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/hostel-bunk.png"
                alt="Student hostel room"
                className="h-32 w-full object-cover"
              />
              <div className="p-3">
                <div className="text-sm font-semibold text-emerald-950 dark:text-emerald-100">
                  Student hostels
                </div>
                <p className="mt-1 text-xs text-zinc-700 dark:text-zinc-300">
                  Safe shared rooms and bunk beds for students and interns in
                  Kigali.
                </p>
              </div>
            </div>
            <div className="overflow-hidden rounded-2xl border border-emerald-900/10 bg-zinc-100 dark:border-emerald-500/30 dark:bg-zinc-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/car-landcruiser.png"
                alt="Airport pickup car"
                className="h-32 w-full object-cover"
              />
              <div className="p-3">
                <div className="text-sm font-semibold text-emerald-950 dark:text-emerald-100">
                  Airport pickup
                </div>
                <p className="mt-1 text-xs text-zinc-700 dark:text-zinc-300">
                  Guests can add an airport pickup car to their booking instead of messaging on WhatsApp.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-10 rounded-3xl border border-emerald-900/10 bg-emerald-900 px-6 py-7 text-white dark:border-emerald-500/40">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">
              Ready to launch your TripRwanda MVP?
            </h2>
            <p className="mt-3 text-sm text-emerald-50/90">
              Start with a few trusted apartments in Kigali, then grow into
              long‑stay rentals and car services using the same booking engine.
            </p>
          </div>
          <div className="mt-4 flex flex-col gap-3 sm:w-64">
            <Link
              href="/owner"
              className="inline-flex h-11 items-center justify-center rounded-xl bg-white px-4 text-sm font-medium text-emerald-900 hover:bg-emerald-50"
            >
              List your first apartment
            </Link>
            <Link
              href="/listings"
              className="inline-flex h-11 items-center justify-center rounded-xl border border-emerald-400 px-4 text-sm font-medium text-emerald-50 hover:bg-emerald-800"
            >
              Explore demo listings
            </Link>
          </div>
        </div>
      </section>

      <section className="mt-10 rounded-3xl border border-emerald-900/10 bg-white p-6 sm:p-8 dark:border-white/15 dark:bg-zinc-950">
        <h2 className="text-xl font-semibold tracking-tight text-emerald-950 dark:text-emerald-50">
          Places your guests can visit in Rwanda
        </h2>
        <p className="mt-2 text-sm text-zinc-700 dark:text-zinc-300">
          Use TripRwanda to host guests who are not only staying in Kigali but
          also exploring the rest of the country.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="overflow-hidden rounded-2xl border border-emerald-900/10 bg-emerald-50 text-sm dark:border-emerald-500/40 dark:bg-emerald-950/40">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/kigali-convention-small.png"
              alt="Kigali Convention Centre"
              className="h-24 w-full object-cover"
            />
            <div className="p-4">
              <div className="font-semibold text-emerald-900 dark:text-emerald-100">
                Kigali city
              </div>
              <p className="mt-1 text-emerald-900/80 dark:text-emerald-100/80">
                Convention Centre, museums, cafes and nightlife—home base for most
                trips.
              </p>
            </div>
          </div>
          <div className="overflow-hidden rounded-2xl border border-emerald-900/10 bg-emerald-50 text-sm dark:border-emerald-500/40 dark:bg-emerald-950/40">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/canopy-bridge.png"
              alt="Forest canopy bridge"
              className="h-24 w-full object-cover"
            />
            <div className="p-4">
              <div className="font-semibold text-emerald-900 dark:text-emerald-100">
                Musanze & Volcanoes
              </div>
              <p className="mt-1 text-emerald-900/80 dark:text-emerald-100/80">
                Gorilla trekking and mountain views—perfect for weekend packages.
              </p>
            </div>
          </div>
          <div className="overflow-hidden rounded-2xl border border-emerald-900/10 bg-emerald-50 text-sm dark:border-emerald-500/40 dark:bg-emerald-950/40">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/lake-kivu.png"
              alt="Lake Kivu shoreline"
              className="h-24 w-full object-cover"
            />
            <div className="p-4">
              <div className="font-semibold text-emerald-900 dark:text-emerald-100">
                Lake Kivu (Gisenyi & Kibuye)
              </div>
              <p className="mt-1 text-emerald-900/80 dark:text-emerald-100/80">
                Lakeside apartments and hotels for relaxing after conferences or
                safaris.
              </p>
            </div>
          </div>
          <div className="overflow-hidden rounded-2xl border border-emerald-900/10 bg-emerald-50 text-sm dark:border-emerald-500/40 dark:bg-emerald-950/40">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/akagera-wildlife.png"
              alt="Akagera National Park savannah"
              className="h-24 w-full object-cover"
            />
            <div className="p-4">
              <div className="font-semibold text-emerald-900 dark:text-emerald-100">
                Akagera National Park
              </div>
              <p className="mt-1 text-emerald-900/80 dark:text-emerald-100/80">
                Combine park lodges with your safari vehicles and city stays in
                one booking flow.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
