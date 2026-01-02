import React, { useEffect, useRef, useState } from 'react'
import { trailersStyles, trailersCSS } from '../assets/dummyStyles'
import { Calendar, ChevronLeft, ChevronRight, Clapperboard, Clock, Play, X } from 'lucide-react'

const API_BASE = 'http://localhost:5000'

const PLACEHOLDER_THUMB =
  "https://via.placeholder.com/800x450?text=No+Thumbnail";

/* ================= HELPERS ================= */

const getUploadUrl = (input) => {
  if (!input) return null;

  if (typeof input === "string") {
    if (input.startsWith("http://") || input.startsWith("https://"))
      return input;
    return `${API_BASE}/uploads/${input}`;
  }

  if (typeof input === "object") {
    const possible =
      input.url ||
      input.path ||
      input.filename ||
      input.file ||
      input.image ||
      "";
    if (possible) return getUploadUrl(possible);
  }
  return null;
};

const formatDuration = (dur) => {
  if (!dur) return "";
  if (typeof dur === "string") return dur;
  if (typeof dur === "number") return `${dur}m`;
  const h = dur.hours ?? 0;
  const m = dur.minutes ?? 0;
  if (h && m) return `${h}h ${m}m`;
  if (h) return `${h}h`;
  if (m) return `${m}m`;
  return "";
};

const mapMovieToTrailerItem = (movie) => {
  const lt = movie.latestTrailer || {};
  const title = lt.title || movie.movieName || movie.title || "Untitled";

  return {
    id: movie._id || movie.id,
    title,
    thumbnail:
      getUploadUrl(lt.thumbnail) ||
      getUploadUrl(movie.poster) ||
      PLACEHOLDER_THUMB,
    videoUrl:
      lt.videoUrl || lt.videoId || movie.trailerUrl || movie.videoUrl || "",
    duration: formatDuration(lt.duration || movie.duration),
    year: lt.year || movie.year || "",
    genre:
      (lt.genres && lt.genres.join(", ")) ||
      (movie.categories && movie.categories.join(", ")) ||
      "",
    description: lt.description || movie.story || "",
    credits: {},
  };
};

/* ================= COMPONENT ================= */

const Trailers = () => {
  const [trailers, setTrailers] = useState([])
  const [featuredTrailer, setFeaturedTrailer] = useState(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const carouselRef = useRef(null)

  /* ================= FETCH DATA ================= */

  useEffect(() => {
    const ac = new AbortController()

    async function load() {
      try {
        setLoading(true)
        const res = await fetch(
          `${API_BASE}/api/movies?type=latestTrailers&limit=50`,
          { signal: ac.signal }
        )

        if (!res.ok) throw new Error("Server Error")

        const json = await res.json()
        const items = Array.isArray(json.items) ? json.items : []
        const mapped = items.map(mapMovieToTrailerItem)

        setTrailers(mapped)
        setFeaturedTrailer(mapped.length > 0 ? mapped[0] : null)
        setLoading(false)
      } catch (err) {
        if (err.name !== "AbortError") {
          setError("Failed to load trailers")
          setLoading(false)
        }
      }
    }

    load()
    return () => ac.abort()
  }, [])

  /* ================= SCROLL ================= */

  const scrollLeft = () => {
    carouselRef.current?.scrollBy({ left: -280, behavior: "smooth" })
  }

  const scrollRight = () => {
    carouselRef.current?.scrollBy({ left: 280, behavior: "smooth" })
  }

  const selectTrailer = (trailer) => {
    setFeaturedTrailer(trailer)
    setIsPlaying(false)
  }

  const getEmbedUrl = (url) => {
    if (!url) return ""
    try {
      const u = new URL(url)
      if (u.hostname.includes("youtube.com")) {
        return `https://www.youtube.com/embed/${u.searchParams.get("v")}`
      }
      if (u.hostname === "youtu.be") {
        return `https://www.youtube.com/embed/${u.pathname.slice(1)}`
      }
      return url
    } catch {
      return url
    }
  }

  /* ================= STATES ================= */

  if (loading) {
    return (
      <div className={trailersStyles.container}>
        <div className="py-12 text-center text-gray-300">Loading trailers...</div>
      </div>
    )
  }

  if (error || !featuredTrailer) {
    return (
      <div className={trailersStyles.container}>
        <div className="py-12 text-center text-red-400">
          No trailers available
        </div>
      </div>
    )
  }

  /* ================= UI ================= */

  return (
    <div className={trailersStyles.container}>
      <main className={trailersStyles.main}>
        <div className={trailersStyles.layout}>

          {/* LEFT */}
          <div className={trailersStyles.leftSide}>
            <h2 className={trailersStyles.leftTitle}>
              <Clapperboard /> Latest Trailers
            </h2>

            <div className={trailersStyles.carousel}>
              <button onClick={scrollLeft}><ChevronLeft /></button>
              <button onClick={scrollRight}><ChevronRight /></button>
              <span>{trailers.length} trailers</span>
            </div>

            <div ref={carouselRef} className={trailersStyles.carousel}>
              {trailers.map(trailer => (
                <div
                  key={trailer.id}
                  onClick={() => selectTrailer(trailer)}
                  className={trailersStyles.carouselItem.base}
                >
                  <img
                    src={trailer.thumbnail || PLACEHOLDER_THUMB}
                    alt={trailer.title}
                    loading="lazy"
                  />
                  <h4>{trailer.title}</h4>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT */}
          <div className={trailersStyles.rightSide}>
            <div className={trailersStyles.videoContainer}>
              {isPlaying ? (
                <iframe
                  src={`${getEmbedUrl(featuredTrailer.videoUrl)}?autoplay=1&mute=${isMuted ? 1 : 0}`}
                  title={featuredTrailer.title}
                  allowFullScreen
                />
              ) : (
                <div className={trailersStyles.thumbnailContainer}>
                  <img
                    src={featuredTrailer.thumbnail || PLACEHOLDER_THUMB}
                    alt={featuredTrailer.title}
                  />
                  <button onClick={() => setIsPlaying(true)}>
                    <Play />
                  </button>
                </div>
              )}
            </div>

            <h2>{featuredTrailer.title}</h2>
            <p>{featuredTrailer.description}</p>

            <div className={trailersStyles.trailerMeta}>
              <span><Clock /> {featuredTrailer.duration}</span>
              <span><Calendar /> {featuredTrailer.year}</span>
            </div>

            <div className={trailersStyles.genreContainer}>
              {(featuredTrailer.genre || "")
                .split(",")
                .filter(Boolean)
                .map((g, i) => (
                  <span key={i}>{g.trim()}</span>
                ))}
            </div>

          </div>

        </div>
      </main>

      <style jsx>{trailersCSS}</style>
    </div>
  )
}

export default Trailers
