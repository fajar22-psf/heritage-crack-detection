import React, { useState, useContext, useRef } from "react";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";
import { Navigate } from "react-router-dom";

function CrackDetector() {
  const { user, token, loading } = useContext(AuthContext);
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loadingPrediction, setLoadingPrediction] = useState(false);
  const fileInputRef = useRef();

  if (loading) {
    return (
      <div style={{ textAlign: "center", marginTop: 50, fontSize: 18 }}>
        Loading user data...
      </div>
    );
  }

  if (!user || !token) {
    return <Navigate to="/login" replace />;
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
      setResult(null);
      setError("");
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setPreview(null);
    setResult(null);
    setError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError("Please upload an image before predicting.");
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      setLoadingPrediction(true);
      setError("");
      const response = await axios.post("http://localhost:8000/predict", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.data && response.data.prediction) {
        setResult(response.data);
      } else {
        setError("Prediction failed. No result returned.");
      }
    } catch (err) {
      setError(err.response?.data?.error || "Prediction failed. Server error.");
    } finally {
      setLoadingPrediction(false);
    }
  };

  return (
    <div
      style={{
        padding: "2rem",
        maxWidth: 600,
        margin: "2rem auto",
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
        borderRadius: 12,
        backgroundColor: "#fff",
      }}
    >
      <h2
        style={{
          textAlign: "center",
          marginBottom: "1.5rem",
          fontWeight: 700,
          fontSize: "2rem",
          color: "#004085",
        }}
      >
        Crack Detector
      </h2>

      <div
        onClick={() => fileInputRef.current.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setSelectedFile(e.dataTransfer.files[0]);
            setPreview(URL.createObjectURL(e.dataTransfer.files[0]));
            setResult(null);
            setError("");
          }
        }}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            fileInputRef.current.click();
          }
        }}
        role="button"
        aria-label="Upload image by clicking or drag and drop"
        style={{
          border: "2px dashed #007bff",
          borderRadius: 10,
          padding: "2.5rem",
          textAlign: "center",
          color: "#007bff",
          cursor: "pointer",
          marginBottom: "1rem",
          userSelect: "none",
          outline: "none",
          transition: "border-color 0.3s, background-color 0.3s",
        }}
        onFocus={(e) => (e.currentTarget.style.borderColor = "#0056b3")}
        onBlur={(e) => (e.currentTarget.style.borderColor = "#007bff")}
        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#e9f2ff")}
        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
      >
        {preview ? (
          <img
            src={preview}
            alt="Preview of selected file"
            style={{
              maxWidth: "100%",
              maxHeight: 320,
              borderRadius: 8,
              marginBottom: 12,
              boxShadow: "0 3px 10px rgba(0,0,0,0.1)",
            }}
          />
        ) : (
          <p
            style={{
              margin: 0,
              fontSize: "1.1rem",
              fontWeight: 500,
              userSelect: "none",
            }}
          >
            Drag & drop an image here, or click to select a file
          </p>
        )}
      </div>

      <input
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        ref={fileInputRef}
        style={{ display: "none" }}
      />

      {selectedFile && (
        <div
          style={{
            marginBottom: "1.5rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
          }}
        >
          <strong
            style={{
              fontSize: "1rem",
              color: "#212529",
              maxWidth: 350,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
            title={selectedFile.name}
          >
            {selectedFile.name}
          </strong>
          <button
            onClick={handleRemoveFile}
            aria-label="Remove selected file"
            style={{
              backgroundColor: "#dc3545",
              border: "none",
              color: "white",
              padding: "6px 12px",
              borderRadius: 6,
              cursor: "pointer",
              fontWeight: "600",
              fontSize: "0.9rem",
              transition: "background-color 0.3s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#b02a37")}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#dc3545")}
          >
            Remove
          </button>
        </div>
      )}

      <div style={{ textAlign: "center", marginBottom: "2rem" }}>
        <button
          onClick={handleUpload}
          disabled={loadingPrediction}
          aria-disabled={loadingPrediction}
          style={{
            backgroundColor: loadingPrediction ? "#6c757d" : "#007bff",
            color: "white",
            border: "none",
            padding: "12px 30px",
            borderRadius: 8,
            fontSize: "1.1rem",
            fontWeight: "600",
            cursor: loadingPrediction ? "not-allowed" : "pointer",
            userSelect: "none",
            boxShadow: loadingPrediction
              ? "none"
              : "0 4px 12px rgba(0,123,255,0.4)",
            transition: "background-color 0.3s, box-shadow 0.3s",
          }}
          onMouseEnter={(e) => {
            if (!loadingPrediction) e.currentTarget.style.backgroundColor = "#0056b3";
          }}
          onMouseLeave={(e) => {
            if (!loadingPrediction) e.currentTarget.style.backgroundColor = "#007bff";
          }}
        >
          {loadingPrediction ? "Predicting..." : "Predict"}
        </button>
      </div>

      {result && (
        <div
          style={{
            marginTop: "2rem",
            padding: "1.2rem 1.5rem",
            borderRadius: 10,
            backgroundColor: "#d4edda",
            color: "#155724",
            border: "1.5px solid #28a745",
            textAlign: "center",
            boxShadow: "0 2px 8px rgba(40,167,69,0.2)",
          }}
          role="alert"
          aria-live="polite"
        >
          <h3 style={{ marginTop: 0, marginBottom: 8 }}>Result</h3>
          <p style={{ fontSize: "1.1rem", fontWeight: "600" }}>
            <span>{result.prediction}</span> with{" "}
            <span>{parseFloat(result.confidence).toFixed(2)}%</span> confidence.
          </p>
        </div>
      )}

      {error && (
        <p
          style={{
            color: "#dc3545",
            marginTop: "1.5rem",
            textAlign: "center",
            fontWeight: "600",
            backgroundColor: "#f8d7da",
            borderRadius: 10,
            padding: "0.9rem 1.2rem",
            border: "1.5px solid #dc3545",
            boxShadow: "0 2px 8px rgba(220,53,69,0.2)",
          }}
          role="alert"
          aria-live="assertive"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export default CrackDetector;
