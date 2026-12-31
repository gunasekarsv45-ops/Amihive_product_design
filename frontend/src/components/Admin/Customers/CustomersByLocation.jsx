import React, { useState, useRef } from "react";
import { ComposableMap, Geographies, Geography } from "react-simple-maps";

const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

export default function CustomersByLocation({
  hideTitle = false,
  locations = [],
  metricsMap = null,
}) {
  const [hoveredGeo, setHoveredGeo] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const containerRef = useRef(null);

  // Derive country metrics map from locations prop or metricsMap
  const activeMetrics = React.useMemo(() => {
    if (metricsMap) return metricsMap;
    if (Array.isArray(locations) && locations.length > 0) {
      const map = {};
      const colors = ["#2563eb", "#3b82f6", "#60a5fa", "#81aeff", "#93c5fd"];
      locations.forEach((loc, idx) => {
        const country = loc.country || "Other";
        const count = Number(loc.count || 0).toLocaleString("en-IN");
        const percentage = `${Number(loc.percentage || 0).toFixed(0)}%`;
        const color = colors[idx % colors.length];
        map[country] = { count, percentage, color };
        if (country === "United States") {
          map["United States of America"] = { count, percentage, color };
        }
      });
      return map;
    }
    return {};
  }, [locations, metricsMap]);

  const getCountryStyle = (geoName) => {
    if (activeMetrics[geoName]) {
      return activeMetrics[geoName].color || "#60a5fa";
    }
    return "#e4ecfb";
  };

  const handleMouseMove = (e) => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setMousePos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    }
  };

  const activeCountry = hoveredGeo
    ? hoveredGeo === "United States of America"
      ? "United States"
      : hoveredGeo
    : null;
  const metrics = activeCountry ? activeMetrics[activeCountry] : null;

  return (
    <div className="w-full flex flex-col h-full justify-between">
      {!hideTitle && (
        <div className="mb-2 flex items-center justify-between">
          <h3 className="m-0 text-[#10172f] text-[14.5px] font-extrabold tracking-[-0.01em]">
            Customers by Location
          </h3>
        </div>
      )}

      {/* Expanded World Map Container */}
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        className="relative w-[calc(100%+16px)] -mx-2 flex-1 flex items-center justify-center overflow-visible"
      >
        <ComposableMap
          projectionConfig={{
            scale: 145,
            center: [15, 10],
          }}
          width={800}
          height={380}
          className="w-full h-auto max-h-[195px] select-none pointer-events-auto"
        >
          <Geographies geography={geoUrl}>
            {({ geographies }) =>
              geographies && geographies.length > 0 ? (
                geographies.map((geo) => {
                  const geoName = geo.properties.name;
                  const countryFill = getCountryStyle(geoName);

                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      onMouseEnter={() => setHoveredGeo(geoName)}
                      onMouseLeave={() => setHoveredGeo(null)}
                      style={{
                        default: {
                          fill: countryFill,
                          stroke: "#ffffff",
                          strokeWidth: 0.5,
                          outline: "none",
                          transition: "all 0.18s ease",
                        },
                        hover: {
                          fill: "#1d4ed8",
                          stroke: "#ffffff",
                          strokeWidth: 0.7,
                          outline: "none",
                          cursor: "pointer",
                        },
                        pressed: {
                          fill: "#1e40af",
                          stroke: "#ffffff",
                          strokeWidth: 0.5,
                          outline: "none",
                        },
                      }}
                    />
                  );
                })
              ) : (
                <text x="400" y="190" textAnchor="middle" fill="#94a3b8" fontSize="14" fontWeight="600">
                  Loading world map...
                </text>
              )
            }
          </Geographies>
        </ComposableMap>

        {/* Dynamic Tooltip on Hover */}
        {hoveredGeo && (
          <div
            className="absolute text-white px-3 py-1.5 rounded-lg text-[11px] shadow-[0_8px_24px_rgba(16,24,40,0.28)] pointer-events-none z-[100] whitespace-nowrap border border-white/15 bg-[#10172f]/95 backdrop-blur-[6px]"
            style={{
              left: `${Math.max(
                65,
                Math.min((containerRef.current?.clientWidth || 300) - 65, mousePos.x)
              )}px`,
              top: mousePos.y < 45 ? `${mousePos.y + 16}px` : `${mousePos.y - 12}px`,
              transform: mousePos.y < 45 ? "translate(-50%, 0)" : "translate(-50%, -100%)",
            }}
          >
            <div className="font-extrabold text-[12px] text-white mb-0.5">
              {activeCountry}
            </div>
            <div className="text-[#93c5fd] font-semibold text-[11px]">
              {metrics ? (
                <>
                  <strong className="text-white font-extrabold">{metrics.count}</strong> users{" "}
                  <span className="text-[#60a5fa] font-extrabold ml-0.5">({metrics.percentage})</span>
                </>
              ) : (
                <span className="text-[#cbd5e1]">No user records for this region</span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
