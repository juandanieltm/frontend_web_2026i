"use client";

import { useState, useEffect } from "react";

export default function Home() {
  const API_KEY = process.env.NEXT_PUBLIC_NASA_API_KEY;

  const [mode, setMode] = useState("today");
  const [date, setDate] = useState("");
  const [count, setCount] = useState(1);

  const [url, setUrl] = useState("");
  const [data, setData] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // 🔥 Construcción de URL
  useEffect(() => {
    let base = `https://api.nasa.gov/planetary/apod?api_key=${API_KEY}`;

    if (mode === "date" && date) {
      base += `&date=${date}`;
    }

    if (mode === "count") {
      base += `&count=${count}`;
    }

    setUrl(base);
  }, [mode, date, count]);

  // 🔥 Consulta API
  const handleFetch = async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch(url);
      const result = await res.json();

      if (!res.ok) throw new Error("Error al consultar la API");

      setData(result);
    } catch (err) {
      setError(err.message);
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  // 🔥 Limpiar
  const handleClear = () => {
    setData(null);
    setError(null);
  };

  // 🔥 Render resultado
  const renderItem = (item) => (
    <div key={item.date} style={{ marginTop: "20px" }}>
      <h2>{item.title}</h2>
      <p>{item.date}</p>

      {item.media_type === "image" ? (
        <img src={item.url} alt={item.title} width="600" />
      ) : (
        <a href={item.url} target="_blank">
          Abrir video en nueva pestaña
        </a>
      )}

      <p>{item.explanation}</p>
    </div>
  );

  return (
    <div style={{ padding: "30px", maxWidth: "900px", margin: "auto" }}>
      <h1>Ejercicio React: NASA APOD</h1>

      {/* 🔘 Radio Buttons */}
      <div>
        <p>Modo de consulta:</p>

        <label>
          <input
            type="radio"
            checked={mode === "today"}
            onChange={() => setMode("today")}
          />
          Hoy
        </label>

        <label style={{ marginLeft: "10px" }}>
          <input
            type="radio"
            checked={mode === "date"}
            onChange={() => setMode("date")}
          />
          Por fecha
        </label>

        <label style={{ marginLeft: "10px" }}>
          <input
            type="radio"
            checked={mode === "count"}
            onChange={() => setMode("count")}
          />
          Aleatorias
        </label>
      </div>

      {/* 📅 Fecha */}
      {mode === "date" && (
        <div style={{ marginTop: "10px" }}>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
      )}

      {/* 🔢 Count */}
      {mode === "count" && (
        <div style={{ marginTop: "10px" }}>
          <input
            type="number"
            min="1"
            max="10"
            value={count}
            onChange={(e) => setCount(e.target.value)}
          />
        </div>
      )}

      {/* 🔘 Botones */}
      <div style={{ marginTop: "20px" }}>
        <button onClick={handleFetch}>Consultar NASA APOD</button>
        <button onClick={handleClear} style={{ marginLeft: "10px" }}>
          Limpiar
        </button>
      </div>

      {/* ⏳ Estados */}
      {loading && <p>Cargando...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {/* 📊 Resultado */}
      {data &&
        (Array.isArray(data)
          ? data.map((item) => renderItem(item))
          : renderItem(data))}
    </div>
  );
}