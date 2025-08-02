import React, { useEffect, useState } from "react";
import axios from "axios";

function HeritageSites() {
  const [sites, setSites] = useState([]);

  useEffect(() => {
    axios.get("http://localhost:5001/unesco").then((res) => {
      setSites(res.data);
    });
  }, []);

  return (
    <div>
      <h2>UNESCO Sites</h2>
      <ul>
        {sites.map((site, idx) => (
          <li key={idx}>
            {site.name_en} - {site.region}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default HeritageSites;
