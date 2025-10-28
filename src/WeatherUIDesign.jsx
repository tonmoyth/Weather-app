import axios from "axios";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  FiSearch,
  FiMapPin,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";
import { WiDayCloudy } from "react-icons/wi";
import { EdgeFade, SkeletonCard } from "./components/EdgeFade";

const API_URL = "https://api.weatherapi.com/v1/forecast.json";

const API_KEY =
  import.meta.env.VITE_WEATHER_KEY || "bdf1a448209448d388873004252810";

export default function WeatherUIDesign() {
  const [city, setCity] = useState("Dhaka");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const scrollRef = useHorizontalScroll();

  const getWeather = async (q) => {
    if (!API_KEY) {
      setErr("Missing WeatherAPI key. Add VITE_WEATHER_KEY in .env");
      return;
    }
    setLoading(true);
    setErr("");
    try {
      // 2 days so we have enough hours for the rail
      const res = await axios.get(
        `${API_URL}?key=${API_KEY}&q=${encodeURIComponent(
          q
        )}&days=2&aqi=no&alerts=no`
      );
      setData(res.data);
    } catch (e) {
      setErr(e?.response?.data?.error?.message || "Failed to fetch weather");
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getWeather(city);
  }, []);

  // Build hourly rail = next 8 hours
  const hours = useMemo(() => {
    const all = data?.forecast?.forecastday?.flatMap((d) => d.hour) || [];
    if (!all.length) return [];
    const now = Math.floor(Date.now() / 1000);
    const next = all.filter((h) => h.time_epoch >= now).slice(0, 8);
    return next.length ? next : all.slice(0, 8);
  }, [data]);

  // Helpers (safe access)
  const title = data?.location?.name || "—";
  const country = data?.location?.country ? `, ${data.location.country}` : "";
  const tempC =
    data?.current?.temp_c != null ? Math.round(data.current.temp_c) : "—";
  const condText = data?.current?.condition?.text || "—";
  const iconUrl = data?.current?.condition?.icon;

  const onSubmit = (e) => {
    e.preventDefault();
    if (city.trim()) getWeather(city.trim());
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setErr("Geolocation not supported in this browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const q = `${coords.latitude},${coords.longitude}`;
        getWeather(q);
      },
      (e) => setErr(e.message || "Location access denied")
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 via-white to-sky-100 text-base-content">
      {/* Top bar / heading */}
      <div className="max-w-md mx-auto px-4 pt-10 pb-4 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-emerald-500 to-sky-500 bg-clip-text text-transparent">
          Real Time Weather App
        </h1>
      </div>

      <main className="max-w-md mx-auto px-4 pb-14">
        {/* Search */}
        <form
          onSubmit={onSubmit}
          className="flex items-center gap-3 sticky top-2 z-20"
        >
          <label className="input input-bordered input-lg flex items-center gap-2 grow rounded-2xl shadow-sm focus-within:ring-2 focus-within:ring-emerald-400/40">
            <FiSearch className="opacity-60" />
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              type="text"
              className="grow"
              placeholder="Enter City Name (e.g., Dhaka)"
              aria-label="City name"
            />
          </label>
          <button
            type="submit"
            className="btn btn-lg border-none rounded-2xl shadow bg-[#00d390] hover:brightness-95 active:scale-95 text-white"
          >
            Search
          </button>
        </form>

        {/* Messages */}
        {loading && (
          <div className="mt-6">
            <SkeletonCard />
          </div>
        )}
        {err && (
          <div className="mt-4 alert alert-error rounded-2xl shadow">{err}</div>
        )}

        {/* Main card */}
        {data && !loading && (
          <div className="mt-6 p-[1px] rounded-3xl bg-gradient-to-r from-sky-400/40 via-emerald-400/40 to-fuchsia-400/40 shadow-xl">
            <div className="card glass bg-base-100/80 backdrop-blur-xl rounded-3xl">
              <div className="card-body items-center text-center p-8">
                <span className="badge badge-outline badge-info mb-2">
                  Updated •{" "}
                  {new Date().toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>

                <h2 className="card-title text-3xl font-bold">
                  {title}
                  {country}
                </h2>

                {/* Big icon with glow */}
                <div className="relative mt-4 w-40 h-40 grid place-items-center">
                  <div className="absolute inset-0 rounded-full blur-2xl bg-emerald-400/20 animate-pulse" />
                  {iconUrl ? (
                    <img
                      src={iconUrl}
                      alt={condText}
                      className="w-36 h-36 object-contain drop-shadow-md"
                    />
                  ) : (
                    <WiDayCloudy className="w-full h-full text-sky-400 drop-shadow-md" />
                  )}
                </div>

                <div className="mt-3 text-5xl font-extrabold leading-none">
                  {tempC}° C
                </div>
                <div className="mt-1 text-base-content/70">{condText}</div>

                {/* Stats row */}
                <div className="mt-5 grid grid-cols-3 gap-3 w-full">
                  <div className="rounded-2xl bg-base-200/70 p-3 text-center border border-base-300 shadow-sm">
                    <div className="text-xs opacity-70">Humidity</div>
                    <div className="text-lg font-semibold">
                      {data.current.humidity}%
                    </div>
                  </div>
                  <div className="rounded-2xl bg-base-200/70 p-3 text-center border border-base-300 shadow-sm">
                    <div className="text-xs opacity-70">Wind</div>
                    <div className="text-lg font-semibold">
                      {data.current.wind_kph} km/h
                    </div>
                  </div>
                  <div className="rounded-2xl bg-base-200/70 p-3 text-center border border-base-300 shadow-sm">
                    <div className="text-xs opacity-70">Feels like</div>
                    <div className="text-lg font-semibold">
                      {Math.round(data.current.feelslike_c)}°C
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Hourly rail */}
        {data && hours.length > 0 && (
          <div className="relative mt-6">
            <EdgeFade left />
            <EdgeFade />

            <button
              onClick={() =>
                scrollRef.current?.scrollBy({ left: -160, behavior: "smooth" })
              }
              className="btn btn-circle bg-[#00d390] border-none text-white absolute -left-3 top-1/2 -translate-y-1/2 z-10 shadow hover:brightness-95"
              aria-label="Previous"
            >
              <FiChevronLeft />
            </button>

            <div
              ref={scrollRef}
              className="flex gap-3 overflow-x-auto scroll-smooth px-8 py-2 scrollbar-hide"
            >
              {hours.map((h, i) => (
                <div
                  key={i}
                  className="card min-w-[102px] rounded-2xl shadow-sm border border-emerald-100 bg-gradient-to-b from-emerald-50 to-green-100 hover:shadow-md hover:-translate-y-0.5 transition-all"
                >
                  <div className="card-body p-3 items-center text-center">
                    <div className="text-[11px] font-semibold text-slate-700">
                      {new Date(h.time).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                    <div className="my-1">
                      <img
                        src={h.condition?.icon}
                        alt={h.condition?.text || "cond"}
                        className="w-10 h-10"
                      />
                    </div>
                    <div className="font-semibold text-slate-800">
                      {Math.round(h.temp_c)}°C
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() =>
                scrollRef.current?.scrollBy({ left: 160, behavior: "smooth" })
              }
              className="btn btn-circle bg-[#00d390] border-none text-white absolute -right-3 top-1/2 -translate-y-1/2 z-10 shadow hover:brightness-95"
              aria-label="Next"
            >
              <FiChevronRight />
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

/* ---------- Helpers ---------- */
function useHorizontalScroll() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onWheel = (e) => {
      if (e.deltaY === 0) return;
      e.preventDefault();
      el.scrollBy({ left: e.deltaY, behavior: "smooth" });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);
  return ref;
}
