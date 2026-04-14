"use client";
import { useState } from "react";

function RadioButton({ label, value, selected, onChange }) {
  return (
    <label
      style={{
        display: "flex",
        alignItems: "center",
        gap: "8px",
        cursor: "pointer",
        padding: "10px 18px",
        borderRadius: "8px",
        border: selected ? "2px solid #378ADD" : "1px solid #ccc",
        background: selected ? "#E6F1FB" : "#fff",
        color: selected ? "#185FA5" : "#333",
        fontWeight: selected ? 600 : 400,
        fontSize: "14px",
        transition: "all 0.15s",
        userSelect: "none",
      }}
    >
      <input
        type="radio"
        value={value}
        checked={selected}
        onChange={() => onChange(value)}
        style={{ display: "none" }}
      />
      <span
        style={{
          width: "14px",
          height: "14px",
          borderRadius: "50%",
          border: selected ? "4px solid #378ADD" : "2px solid #aaa",
          flexShrink: 0,
          transition: "all 0.15s",
        }}
      />
      {label}
    </label>
  );
}

function ApodCard({ item }) {
  const isVideo = item.media_type === "video";
  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #e0e0e0",
        borderRadius: "12px",
        overflow: "hidden",
        marginBottom: "1.5rem",
        boxShadow: "0 2px 8px rgba(0,0,0,0.07)",
      }}
    >
      {isVideo ? (
        <div
          style={{
            position: "relative",
            paddingTop: "56.25%",
            background: "#000",
          }}
        >
          <iframe
            src={item.url}
            title={item.title}
            allowFullScreen
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              border: "none",
            }}
          />
        </div>
      ) : (
        <img
          src={item.hdurl || item.url}
          alt={item.title}
          style={{
            width: "100%",
            maxHeight: "520px",
            objectFit: "cover",
            display: "block",
          }}
        />
      )}
      <div style={{ padding: "1.25rem 1.5rem" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            flexWrap: "wrap",
            gap: "8px",
            marginBottom: "8px",
          }}
        >
          <h2
            style={{
              margin: 0,
              fontSize: "18px",
              fontWeight: 600,
              color: "#111",
            }}
          >
            {item.title}
          </h2>
          <span
            style={{
              fontSize: "12px",
              fontWeight: 600,
              color: "#185FA5",
              background: "#E6F1FB",
              padding: "3px 10px",
              borderRadius: "6px",
              whiteSpace: "nowrap",
            }}
          >
            {item.date}
          </span>
        </div>
        {item.copyright && (
          <p style={{ margin: "0 0 8px", fontSize: "12px", color: "#999" }}>
            © {item.copyright.replace("\n", " ")}
          </p>
        )}
        <p
          style={{
            margin: 0,
            fontSize: "14px",
            lineHeight: "1.7",
            color: "#555",
          }}
        >
          {item.explanation}
        </p>
      </div>
    </div>
  );
}

export default function ApodExplorer() {
  const API_KEY = "lrChIUszLzDxwe63Sj8RFfeq694WQutuOXsSzym7";
  const BASE_URL = "https://api.nasa.gov/planetary/apod";

  const [mode, setMode] = useState("today");
  const [date, setDate] = useState("");
  const [count, setCount] = useState(3);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [queried, setQueried] = useState(false);

  function buildUrl() {
    const params = new URLSearchParams({ api_key: API_KEY });
    if (mode === "date" && date) params.append("date", date);
    if (mode === "count") params.append("count", count);
    return `${BASE_URL}?${params.toString()}`;
  }

  async function fetchApod() {
    setLoading(true);
    setError(null);
    setResults([]);
    setQueried(true);
    try {
      const res = await fetch(buildUrl());
      if (!res.ok) {
        const e = await res.json().catch(() => ({}));
        throw new Error(e.msg || `Error ${res.status}`);
      }
      const data = await res.json();
      setResults(Array.isArray(data) ? data : [data]);
    } catch (err) {
      setError(err.message || "Error al consultar NASA.");
    } finally {
      setLoading(false);
    }
  }

  function handleClear() {
    setResults([]);
    setError(null);
    setQueried(false);
    setDate("");
    setCount(3);
    setMode("today");
  }

  const today = new Date().toISOString().split("T")[0];
  const canFetch =
    mode === "today" || (mode === "date" && date !== "") || mode === "count";

  return (
    <div
      style={{
        maxWidth: "780px",
        margin: "0 auto",
        padding: "2rem 1rem",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ marginBottom: "2rem" }}>
        <h1
          style={{
            margin: "0 0 6px",
            fontSize: "24px",
            fontWeight: 700,
            color: "#111",
          }}
        >
          🔭 NASA APOD Explorer
        </h1>
        <p style={{ margin: 0, fontSize: "14px", color: "#777" }}>
          Astronomy Picture of the Day
        </p>
      </div>

      <div
        style={{
          background: "#f7f7f7",
          border: "1px solid #e0e0e0",
          borderRadius: "12px",
          padding: "1.5rem",
          marginBottom: "1.5rem",
        }}
      >
        <p
          style={{
            margin: "0 0 12px",
            fontSize: "12px",
            fontWeight: 700,
            color: "#999",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
          }}
        >
          Modo de consulta
        </p>
        <div
          style={{
            display: "flex",
            gap: "10px",
            flexWrap: "wrap",
            marginBottom: "1.25rem",
          }}
        >
          <RadioButton
            label="Hoy"
            value="today"
            selected={mode === "today"}
            onChange={setMode}
          />
          <RadioButton
            label="Por fecha"
            value="date"
            selected={mode === "date"}
            onChange={setMode}
          />
          <RadioButton
            label="Aleatorio (count)"
            value="count"
            selected={mode === "count"}
            onChange={setMode}
          />
        </div>

        {mode === "date" && (
          <div style={{ marginBottom: "1.25rem" }}>
            <label
              style={{
                display: "block",
                fontSize: "13px",
                color: "#666",
                marginBottom: "6px",
              }}
            >
              Selecciona una fecha
            </label>
            <input
              type="date"
              value={date}
              min="1995-06-16"
              max={today}
              onChange={(e) => setDate(e.target.value)}
              style={{
                padding: "8px 12px",
                borderRadius: "8px",
                border: "1px solid #ccc",
                fontSize: "14px",
              }}
            />
          </div>
        )}

        {mode === "count" && (
          <div style={{ marginBottom: "1.25rem" }}>
            <label
              style={{
                display: "block",
                fontSize: "13px",
                color: "#666",
                marginBottom: "6px",
              }}
            >
              Cantidad de imágenes: <strong>{count}</strong>
            </label>
            <input
              type="range"
              min={1}
              max={10}
              step={1}
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              style={{ width: "220px" }}
            />
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                width: "220px",
                fontSize: "11px",
                color: "#aaa",
                marginTop: "2px",
              }}
            >
              <span>1</span>
              <span>10</span>
            </div>
          </div>
        )}

        <div style={{ display: "flex", gap: "10px" }}>
          <button
            onClick={fetchApod}
            disabled={!canFetch || loading}
            style={{
              padding: "9px 22px",
              fontSize: "14px",
              fontWeight: 600,
              borderRadius: "8px",
              cursor: canFetch && !loading ? "pointer" : "not-allowed",
              background: canFetch && !loading ? "#185FA5" : "#ccc",
              color: "#fff",
              border: "none",
              transition: "all 0.15s",
            }}
          >
            {loading ? "Consultando…" : "Consultar"}
          </button>
          {queried && (
            <button
              onClick={handleClear}
              style={{
                padding: "9px 22px",
                fontSize: "14px",
                borderRadius: "8px",
                background: "transparent",
                color: "#666",
                border: "1px solid #ccc",
                cursor: "pointer",
              }}
            >
              Limpiar
            </button>
          )}
        </div>
      </div>

      {loading && (
        <div
          style={{
            textAlign: "center",
            padding: "3rem",
            color: "#888",
            fontSize: "14px",
          }}
        >
          <div
            style={{
              width: "32px",
              height: "32px",
              margin: "0 auto 12px",
              border: "3px solid #eee",
              borderTop: "3px solid #378ADD",
              borderRadius: "50%",
              animation: "spin 0.8s linear infinite",
            }}
          />
          Cargando datos de NASA…
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      )}

      {error && (
        <div
          style={{
            background: "#fff0f0",
            border: "1px solid #ffcccc",
            borderRadius: "8px",
            padding: "1rem",
            marginBottom: "1.5rem",
            color: "#c00",
            fontSize: "14px",
          }}
        >
          <strong>Error:</strong> {error}
        </div>
      )}

      {!loading && results.length > 0 && (
        <div>
          <p style={{ margin: "0 0 1rem", fontSize: "13px", color: "#aaa" }}>
            {results.length} resultado{results.length !== 1 ? "s" : ""}
          </p>
          {results.map((item) => (
            <ApodCard key={item.date + item.title} item={item} />
          ))}
        </div>
      )}

      {queried && !loading && results.length === 0 && !error && (
        <div
          style={{
            textAlign: "center",
            padding: "3rem",
            color: "#aaa",
            fontSize: "14px",
          }}
        >
          No se encontraron resultados.
        </div>
      )}
    </div>
  );
}
