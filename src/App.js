import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";

export default function SCurveEditor() {
  const [endValue, setEndValue] = useState(10);
  const axisStartX = 50;
  const axisEndX = 650;
  const axisY = 550;
  const axisTopY = 50;

  const [points, setPoints] = useState([
    { x: axisStartX, y: axisY },
    { x: 200, y: 100 },
    { x: 400, y: 500 },
    { x: axisEndX, y: axisTopY },
  ]);

  const [dragging, setDragging] = useState(null);

  useEffect(() => {
    setPoints((prev) => {
      const updated = [...prev];
      updated[0] = { ...updated[0], x: axisStartX, y: axisY };
      updated[3] = { ...updated[3], x: axisEndX, y: axisTopY };
      return updated;
    });
  }, [endValue]);

  const handleMouseDown = (index) => {
    setDragging(index);
  };

  const handleMouseUp = () => {
    setDragging(null);
  };

  const handleMouseMove = (e) => {
    if (dragging !== null) {
      const svg = e.target.closest("svg").getBoundingClientRect();
      const newPoints = [...points];

      if (dragging === 0) {
        newPoints[0] = { x: axisStartX, y: axisY };
      } else if (dragging === 3) {
        newPoints[3] = { x: axisEndX, y: axisTopY };
      } else {
        newPoints[dragging] = {
          x: e.clientX - svg.left,
          y: e.clientY - svg.top,
        };
      }
      setPoints(newPoints);
    }
  };

  const pathData = `M ${points[0].x} ${points[0].y} C ${points[1].x} ${points[1].y}, ${points[2].x} ${points[2].y}, ${points[3].x} ${points[3].y}`;

  const stepX = (axisEndX - axisStartX) / endValue;
  const ticksX = Array.from({ length: endValue + 1 }, (_, i) => ({
    x: axisStartX + i * stepX,
    value: i,
  }));

  const ticksY = Array.from({ length: 11 }, (_, i) => ({
    y: axisY - (i * (axisY - axisTopY)) / 10,
    value: i * 10,
  }));

  function getBezierPoint(t, p0, p1, p2, p3) {
    const x =
      Math.pow(1 - t, 3) * p0.x +
      3 * Math.pow(1 - t, 2) * t * p1.x +
      3 * (1 - t) * Math.pow(t, 2) * p2.x +
      Math.pow(t, 3) * p3.x;
    const y =
      Math.pow(1 - t, 3) * p0.y +
      3 * Math.pow(1 - t, 2) * t * p1.y +
      3 * (1 - t) * Math.pow(t, 2) * p2.y +
      Math.pow(t, 3) * p3.y;
    return { x, y };
  }

  const curvePoints = ticksX.map((tick) => {
    const t = tick.value / endValue;
    return { x: tick.value, y: getBezierPoint(t, ...points).y };
  });

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-100">
      <div className="bg-white shadow-lg rounded-2xl p-4">
        <svg
          width="700"
          height="600"
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          className="cursor-crosshair"
        >
          {/* X Axis */}
          <line x1={axisStartX} y1={axisY} x2={axisEndX} y2={axisY} stroke="#374151" strokeWidth="2" />
          {ticksX.map((t, i) => (
            <g key={i}>
              <line
                x1={t.x}
                y1={axisY}
                x2={t.x}
                y2={axisTopY}
                stroke={i === Math.floor(endValue / 2) ? "#f43f5e" : "#d1d5db"}
                strokeDasharray="4"
              />
              <text x={t.x} y={axisY + 20} textAnchor="middle" className="text-xs fill-gray-700">
                {t.value}
              </text>
            </g>
          ))}

          {/* Y Axis */}
          <line x1={axisStartX} y1={axisY} x2={axisStartX} y2={axisTopY} stroke="#374151" strokeWidth="2" />
          {ticksY.map((t, i) => (
            <g key={i}>
              <line
                x1={axisStartX}
                y1={t.y}
                x2={axisEndX}
                y2={t.y}
                stroke={i === 5 ? "#f43f5e" : "#d1d5db"}
                strokeDasharray="4"
              />
              <text x={axisStartX - 10} y={t.y + 3} textAnchor="end" className="text-xs fill-gray-700">
                {t.value}%
              </text>
            </g>
          ))}

          {/* Curve */}
          <path d={pathData} fill="none" stroke="#2563eb" strokeWidth="3" />

          {points.map((p, i) => (
            <motion.circle
              key={i}
              cx={p.x}
              cy={p.y}
              r="8"
              fill="#f43f5e"
              stroke="#1f2937"
              strokeWidth="2"
              onMouseDown={() => handleMouseDown(i)}
              whileHover={{ scale: 1.2 }}
              className="cursor-pointer"
            />
          ))}

          {/* Helper lines */}
          <line x1={points[0].x} y1={points[0].y} x2={points[1].x} y2={points[1].y} stroke="#9ca3af" strokeDasharray="4" />
          <line x1={points[2].x} y1={points[2].y} x2={points[3].x} y2={points[3].y} stroke="#9ca3af" strokeDasharray="4" />

          {/* Coordinates */}
          {curvePoints.map((p, i) => (
            <text
              key={i}
              x={axisStartX + (i * (axisEndX - axisStartX)) / endValue}
              y={p.y - 10}
              textAnchor="middle"
              className="text-[10px] fill-gray-600"
            >
              ({p.x}, {Math.round(100 - ((p.y - axisTopY) / (axisY - axisTopY)) * 100)}%)
            </text>
          ))}
        </svg>
        <div className="mt-2 flex items-center gap-2">
          <label className="text-sm font-medium text-gray-700">End X value:</label>
          <input
            type="number"
            value={endValue}
            min={1}
            onChange={(e) => setEndValue(Number(e.target.value))}
            className="border rounded p-1 w-20 text-sm"
          />
        </div>
      </div>
    </div>
  );
}