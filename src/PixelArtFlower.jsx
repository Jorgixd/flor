import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion } from "framer-motion";

// Definición de la rejilla de la flor (Estilo Pixel Art)
const ROWS = 22;
const COLS = 18;

const PixelArtFlower = () => {
  const [mousePos, setMousePos] = useState({ x: -1000, y: -1000 });
  const [isHovering, setIsHovering] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const containerRef = useRef(null);

  // Colores solicitados: Morado (Frontal) y Lila (Revelado)
  const colors = {
    morado: {
      petal: "#7e22ce",
      shadow: "#581c87",
      center: "#fde047",
      stem: "#15803d",
      leaf: "#16a34a",
    },
    lila: {
      petal: "#d8b4fe",
      shadow: "#c084fc",
      center: "#ffffff",
      stem: "#22c55e",
      leaf: "#4ade80",
    },
  };

  // Mapa de píxeles basado en la imagen que pasaste
  const pixelMap = useMemo(() => {
    const grid = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        let type = "empty";
        const isCenter = r >= 6 && r <= 8 && c >= 8 && c <= 9;
        const isPetal =
          (r >= 4 && r <= 10 && c >= 5 && c <= 12 && !isCenter) ||
          ((r === 3 || r === 11) && c >= 7 && c <= 10) ||
          (r >= 5 && r <= 9 && (c === 4 || c === 13));
        const isStem = (c === 9 || c === 8) && r > 10 && r < 20;
        const isLeaf =
          (r === 15 && (c === 6 || c === 7 || c === 10 || c === 11)) ||
          (r === 16 && (c === 5 || c === 12));

        if (isCenter) type = "center";
        else if (isPetal) type = (c + r) % 2 === 0 ? "petal" : "shadow";
        else if (isStem) type = "stem";
        else if (isLeaf) type = "leaf";
        grid.push({ r, c, type });
      }
    }
    return grid;
  }, []);

  // Función híbrida para Mouse y Touch que activa la música automáticamente
  const handleMove = (clientX, clientY) => {
    // Activa la música al primer contacto (interacción del usuario)
    if (!isPlaying) {
      setIsPlaying(true);
    }

    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setMousePos({
      x: clientX - rect.left,
      y: clientY - rect.top,
    });
  };

  return (
    <div className="min-h-screen bg-[#060508] flex flex-col items-center justify-center p-4 select-none overflow-hidden touch-none">
      {/* Iframe de Música Oculto (Se activa al tocar la flor) */}
      {isPlaying && (
        <div className="hidden">
          <iframe
            width="1"
            height="1"
            src="https://www.youtube.com/embed/OukQDrJ7QRQ?autoplay=1&mute=0"
            allow="autoplay"
          />
        </div>
      )}

      {/* Dedicatoria Personalizada */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 text-center"
      >
        <h2 className="text-purple-400 font-mono text-[9px] tracking-[0.6em] uppercase mb-2 opacity-60"></h2>
        <h1 className="text-white text-3xl md:text-4xl font-serif italic tracking-tight">
          Para Anghely de Jorge :3
        </h1>
      </motion.div>

      {/* Contenedor de la Flor Interactiva */}
      <div
        ref={containerRef}
        // Soporte para PC
        onMouseMove={(e) => handleMove(e.clientX, e.clientY)}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        // Soporte para Móvil (Dedo)
        onTouchMove={(e) => {
          setIsHovering(true);
          handleMove(e.touches[0].clientX, e.touches[0].clientY);
        }}
        onTouchStart={() => setIsHovering(true)}
        onTouchEnd={() => setIsHovering(false)}
        className="relative bg-[#0c0c12] p-8 rounded-2xl border border-purple-500/20 shadow-[0_0_80px_rgba(126,34,206,0.1)]"
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${COLS}, 1fr)`,
          width: "min(85vw, 400px)",
          aspectRatio: `${COLS}/${ROWS}`,
          gap: "1.5px",
        }}
      >
        {pixelMap.map((pixel, i) => (
          <Pixel
            key={i}
            pixel={pixel}
            mousePos={mousePos}
            colors={colors}
            isHovering={isHovering}
          />
        ))}
      </div>

      {/* Instrucción dinámica */}
      <div className="mt-12 text-center">
        <p className="text-purple-100/50 font-light text-sm italic">
          {isHovering
            ? "Eres única, Anghely ✨"
            : "Desliza tu dedo sobre la flor..."}
        </p>
      </div>
    </div>
  );
};

// Componente individual de cada Píxel
const Pixel = ({ pixel, mousePos, colors, isHovering }) => {
  const pixelRef = useRef(null);
  const [distance, setDistance] = useState(1000);

  useEffect(() => {
    if (!pixelRef.current) return;
    const rect = pixelRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    // Cálculo de distancia para el efecto de revelado
    const dx =
      mousePos.x +
      pixelRef.current.parentElement.getBoundingClientRect().left -
      centerX;
    const dy =
      mousePos.y +
      pixelRef.current.parentElement.getBoundingClientRect().top -
      centerY;
    setDistance(Math.sqrt(dx * dx + dy * dy));
  }, [mousePos]);

  const isActive = isHovering && distance < 80;

  return (
    <motion.div
      ref={pixelRef}
      animate={{
        backgroundColor: isActive
          ? pixel.type === "empty"
            ? "transparent"
            : colors.lila[pixel.type]
          : pixel.type === "empty"
            ? "transparent"
            : colors.morado[pixel.type],
        scale: isActive ? 1.2 : 1,
        rotateY: isActive ? 180 : 0,
        borderRadius: isActive && pixel.type !== "empty" ? "40%" : "1px",
      }}
      transition={{
        type: "spring",
        stiffness: 250,
        damping: 15,
      }}
      className="w-full h-full relative"
      style={{ zIndex: isActive ? 20 : 1 }}
    />
  );
};

export default PixelArtFlower;
