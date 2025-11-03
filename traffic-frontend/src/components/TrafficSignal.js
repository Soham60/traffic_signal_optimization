import React, { useState, useEffect } from "react";
import { FaCircle } from "react-icons/fa";

function TrafficSignal({ lane, isActive, timer, imageBefore, imageAfter }) {
  const [showAnnotated, setShowAnnotated] = useState(false);

  // Switch between original and YOLO-annotated image
  useEffect(() => {
    if (isActive) {
      setShowAnnotated(false);
      const timeout = setTimeout(() => setShowAnnotated(true), 3000); // after 3 sec
      return () => clearTimeout(timeout);
    }
  }, [isActive]);

  const signalColor = isActive ? "green" : "red";

  return (
    <div
      style={{
        border: "2px solid gray",
        borderRadius: "12px",
        padding: "10px",
        textAlign: "center",
        width: "250px",
        backgroundColor: "#f8f9fa",
        boxShadow: "0 0 10px rgba(0,0,0,0.2)",
      }}
    >
      <h3>{lane} Lane</h3>

      <FaCircle color={signalColor} size={40} style={{ margin: "10px" }} />

      <p>
        <b>Timer:</b> {isActive ? `${timer}s` : "Waiting..."}
      </p>

      <img
        src={showAnnotated ? imageAfter : imageBefore}
        alt={`${lane} lane`}
        style={{
          width: "100%",
          borderRadius: "10px",
          marginTop: "10px",
          height: "150px",
          objectFit: "cover",
        }}
      />
    </div>
  );
}

export default TrafficSignal;
