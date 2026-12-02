import React, { useState } from "react";

const API_URL = "http://localhost:5000/api/auth/login";

function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "เข้าสู่ระบบไม่สำเร็จ");
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      onLogin(data.user);
    } catch (error) {
      setError("ไม่สามารถเชื่อมต่อ Server ได้");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">

      <div className="login-box">

        <div className="login-logo">
          <i className="bi bi-buildings-fill"></i>
        </div>

        <h1>DORMCARE</h1>

        <p className="login-subtitle">
          ระบบจัดการหอพัก
        </p>

        <form onSubmit={handleLogin}>

          <div className="login-input-group">
            <label>Username</label>

            <div className="login-input">
              <i className="bi bi-person"></i>

              <input
                type="text"
                placeholder="กรอก Username"
                value={username}
                onChange={(e) =>
                  setUsername(e.target.value)
                }
                required
              />
            </div>
          </div>


          <div className="login-input-group">
            <label>Password</label>

            <div className="login-input">
              <i className="bi bi-lock"></i>

              <input
                type="password"
                placeholder="กรอก Password"
                value={password}
                onChange={(e) =>
                  setPassword(e.target.value)
                }
                required
              />
            </div>
          </div>


          {error && (
            <div className="login-error">
              <i className="bi bi-exclamation-circle"></i>
              {error}
            </div>
          )}


          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading ? (
              "กำลังเข้าสู่ระบบ..."
            ) : (
              <>
                <i className="bi bi-box-arrow-in-right"></i>
                เข้าสู่ระบบ
              </>
            )}
          </button>

        </form>


        <div className="login-footer">
          DORMCARE © 2026
        </div>

      </div>

    </div>
  );
}

export default Login;