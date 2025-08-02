import React, { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

const Dashboard = () => {
  const { user } = useContext(AuthContext);

  if (!user)
    return (
      <p
        style={{
          marginTop: "3rem",
          textAlign: "center",
          fontSize: "1.2rem",
          color: "#555",
        }}
      >
        Please login to access the dashboard.
      </p>
    );

  return (
    <>
      <style>{`
        .dashboard-container {
          max-width: 480px;
          margin: 3rem auto;
          padding: 2rem;
          background: #ffffff;
          border-radius: 12px;
          box-shadow: 0 4px 12px rgb(0 0 0 / 0.1);
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          color: #333;
          text-align: center;
        }

        .dashboard-container h2 {
          margin-bottom: 0.5rem;
          font-size: 2rem;
          color: #007BFF;
        }

        .dashboard-container p {
          font-size: 1.1rem;
          margin: 0.3rem 0;
        }

        @media (max-width: 600px) {
          .dashboard-container {
            margin: 2rem 1rem;
            padding: 1.5rem;
          }
          .dashboard-container h2 {
            font-size: 1.75rem;
          }
          .dashboard-container p {
            font-size: 1rem;
          }
        }
      `}</style>

      <div className="dashboard-container" role="main" aria-label="User Dashboard">
        <h2>Welcome, {user.username}!</h2>
        <p>
          <strong>Email:</strong> {user.email}
        </p>
      </div>
    </>
  );
};

export default Dashboard;
