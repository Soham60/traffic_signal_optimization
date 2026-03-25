import React, { useEffect, useState, useRef } from "react";
import { FaTrafficLight } from "react-icons/fa";

const LANE_ORDER = ["North", "East", "South", "West"];

const Dashboard = () => {
  const [trafficData, setTrafficData] = useState([]);
  const [currentLane, setCurrentLane] = useState("");
const [currentSignal, setCurrentSignal] = useState("");

  const [timer, setTimer] = useState(0);
  const prevLaneRef = useRef("");
  const timerRef = useRef(null);
const [signalState, setSignalState] = useState("GREEN");
  const fetchData = async () => {
  try {
    // 1️⃣ Get current lane + green time
    const currentRes = await fetch("http://localhost:8080/api/traffic/current-status");
    const currentData = await currentRes.json();
    const lane = currentData.lane;
    const time = currentData.greenTime;

    // ✅ Update only if lane changed
    if (lane !== prevLaneRef.current && timer <= 1){
      setCurrentLane(lane);
      setTimer(time);
      prevLaneRef.current = lane;
    }

    // 2️⃣ Get all traffic records
    const allRes = await fetch("http://localhost:8080/api/traffic/all");
    const allData = await allRes.json();

    // Deduplicate lanes
    const byLane = new Map();
    allData.forEach((rec) => {
      const loc = rec.locationName ? String(rec.locationName).trim() : "";
      const base = loc.replace(/\s*Lane\s*$/i, "");
      const prev = byLane.get(base);
      const prevTime = prev?.analyzedAt ? Date.parse(prev.analyzedAt) : 0;
      const curTime = rec.analyzedAt ? Date.parse(rec.analyzedAt) : 0;
      if (!prev || curTime >= prevTime) byLane.set(base, { ...rec, base });
    });

    // Order lanes
    const ordered = LANE_ORDER.map((name) => {
      const entry = byLane.get(name);
      if (entry) {
        return { ...entry, base: name, displayName: entry.locationName || `${name} Lane` };
      }
      return {
        id: `placeholder-${name}`,
        base: name,
        displayName: `${name} Lane`,
        vehicleCount: 0,
        avgDensity: 0,
        suggestedGreenTime: 15,
      };
    });

    setTrafficData(ordered);
  } catch (err) {
    console.error("Error fetching dashboard data:", err);
  }
};


  // Initial fetch + every 5s update
  useEffect(() => {
  fetchData(); // initial load only
}, []);

  // Countdown timer logic
  useEffect(() => {
  if (timerRef.current) clearInterval(timerRef.current);

  if (timer > 0) {
    timerRef.current = setInterval(() => {
      setTimer((prev) => {
  // 🟡 Yellow phase
  if (prev <= 3 && prev > 0) {
    setSignalState("YELLOW");
  }

  // 🔥 CALL BACKEND at 5 sec
  if (prev === 5 || prev <= 1) {
  fetchData();
}

  // 🔴 Switch at 0
  if (prev <= 1) {
    clearInterval(timerRef.current);
    setSignalState("GREEN");
    fetchData();
    return 0;
  }

  return prev - 1;
});
    }, 1000);
  }

  return () => clearInterval(timerRef.current);
}, [timer]);
  const getSignalImage = (laneBase) => {
  // 🔴 If not current lane → always red
  if (laneBase !== currentLane) return "/images/red-signal.png";

  // 🟡 If current lane + last 3 sec → yellow
  if (signalState === "YELLOW") return "/images/yellow-signal.png";

  // 🟢 Otherwise → green
  return "/images/green-signal.png";
};

  return (
    <div style={{ minHeight: "100vh", background: "#0f4c81", color: "#fff", padding: 20 }}>
      <h1 style={{ textAlign: "center", marginBottom: 10, fontSize: 28 }}>
        <FaTrafficLight style={{ marginRight: 8 }} />
        Traffic Density Dashboard
      </h1>

      <div
        style={{
          maxWidth: 900,
          margin: "0 auto 20px",
          textAlign: "center",
          padding: 12,
          background: "rgba(255,255,255,0.06)",
          borderRadius: 10,
        }}
      >
        <div style={{ fontSize: 18, fontWeight: 700 }}>
          Current Green Signal: {currentLane || "—"}
        </div>
        <div style={{ marginTop: 6 }}>
          Remaining Time: <b>{timer}s</b>
        </div>
      </div>

      <div style={{ width: "100%", maxWidth: 1000, margin: "0 auto", position: "relative" }}>
        {/* North */}
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 20 }}>
          <RenderLane
            data={trafficData}
            base="North"
            currentLane={currentLane}
            timer={timer}
            getSignalImage={getSignalImage}
          />
        </div>

        {/* Middle Row */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <RenderLane
            data={trafficData}
            base="West"
            currentLane={currentLane}
            timer={timer}
            getSignalImage={getSignalImage}
          />

          <div
            style={{
              width: "33%",
              textAlign: "center",
              padding: 14,
              background: "rgba(255,255,255,0.06)",
              borderRadius: 10,
            }}
          >
            <div style={{ fontWeight: 700, marginBottom: 4 }}>📊 Intersection Analytics</div>
            <div>Avg density: {computeAvgDensity(trafficData)}</div>
            <div>Total vehicles: {computeTotalVehicles(trafficData)}</div>
          </div>

          <RenderLane
            data={trafficData}
            base="East"
            currentLane={currentLane}
            timer={timer}
            getSignalImage={getSignalImage}
          />
        </div>

        {/* South */}
        <div style={{ display: "flex", justifyContent: "center", marginTop: 20 }}>
          <RenderLane
            data={trafficData}
            base="South"
            currentLane={currentLane}
            timer={timer}
            getSignalImage={getSignalImage}
          />
        </div>
      </div>
    </div>
  );
};

// Reusable component
const RenderLane = ({ data, base, currentLane, getSignalImage, timer }) => {
  return (
    <>
      {data
        .filter((t) => t.base === base)
        .map((item) => (
          <LaneCard
            key={item.id}
            item={item}
            currentLane={currentLane}
            getSignalImage={getSignalImage}
            timer={timer}
          />
        ))}
    </>
  );
};

const LaneCard = ({ item, currentLane, getSignalImage, timer }) => {
  const base = item.base;
  const isActive = base === currentLane;
  return (
    <div
      style={{
        width: 220,
        background: isActive ? "rgba(0,128,0,0.16)" : "rgba(255,255,255,0.03)",
        padding: 12,
        borderRadius: 10,
        textAlign: "center",
        boxShadow: "0 6px 18px rgba(0,0,0,0.25)",
        margin: 6,
      }}
    >
      <img src={getSignalImage(base)} alt="signal" style={{ width: 72 }} />
      <div style={{ fontWeight: 700, marginTop: 8 }}>{item.displayName}</div>
      <div style={{ marginTop: 6 }}>Vehicles: {item.vehicleCount ?? 0}</div>
      <div>Density: {item.avgDensity ?? 0}</div>
      <div>
  Green: {item.suggestedGreenTime ?? 0}s{" "}
  {/* {base === currentLane && (
    <div>⏳ {timer}s</div>
  )} */}
</div>

      {isActive && (
        <div style={{ marginTop: 8, color: "#ffdd57", fontWeight: 700 }}>⏳ {timer}s</div>
      )}
    </div>
  );
};

// Helpers
function computeAvgDensity(list) {
  if (!list.length) return 0;
  const sum = list.reduce((a, b) => a + Number(b.avgDensity || 0), 0);
  return (sum / list.length).toFixed(2);
}

function computeTotalVehicles(list) {
  if (!list.length) return 0;
  return list.reduce((a, b) => a + (Number(b.vehicleCount) || 0), 0);
}

export default Dashboard;
