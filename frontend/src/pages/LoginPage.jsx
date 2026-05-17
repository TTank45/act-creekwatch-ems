import { useState } from "react";
import { useNavigate } from "react-router-dom";

function LoginPage() {
const [username, setUsername] = useState("");
const [password, setPassword] = useState("");
const [failedAttempts, setFailedAttempts] = useState(0);
const [lockoutUntil, setLockoutUntil] = useState(null);  const navigate = useNavigate();
const logSecurityEvent = async (
  event,
  username
) => {
  try {
    await fetch(
      "http://localhost:5000/api/security/log",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          event,
          username,
        }),
      }
    );
  } catch (error) {
    console.error(
      "Security logging failed",
      error
    );
  }
};

const handleLogin = async (e) => {
        e.preventDefault();

    if (lockoutUntil && Date.now() < lockoutUntil) {
  const remainingSeconds = Math.ceil(
    (lockoutUntil - Date.now()) / 1000
  );

  alert(
    `Too many failed attempts. Try again in ${remainingSeconds} seconds.`
  );

  return;
}

    const lowerUser = username.toLowerCase();
try {
  const response = await fetch(
    "http://localhost:5000/api/auth/login",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username: lowerUser,
        password,
      }),
    }
  );

  if (!response.ok) {
    const newAttempts = failedAttempts + 1;

    logSecurityEvent(
      "FAILED_LOGIN",
      lowerUser
    );

    setFailedAttempts(newAttempts);

    if (newAttempts >= 5) {
      const lockTime =
        Date.now() + 60 * 1000;

      setLockoutUntil(lockTime);

      logSecurityEvent(
        "ACCOUNT_LOCKOUT",
        lowerUser
      );

      alert(
        "Too many failed attempts. Login locked for 1 minute."
      );

      return;
    }

    alert(
      `Invalid username. Attempt ${newAttempts}/5`
    );

    return;
  }

  const userData = await response.json();

  localStorage.setItem(
    "user",
    JSON.stringify({
      username:
        userData.username
          .charAt(0)
          .toUpperCase() +
        userData.username.slice(1),
      role: userData.role,
    })
  );

  setFailedAttempts(0);
  setLockoutUntil(null);

  logSecurityEvent(
    "SUCCESSFUL_LOGIN",
    lowerUser
  );

  navigate("/");
} catch (error) {
  console.error(error);

  alert("Login failed");
}
   
  };

  return (
    <div
      style={{
        minHeight: "80vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <form
        onSubmit={handleLogin}
        style={{
          width: "300px",
          padding: "30px",
          border: "1px solid #ccc",
          borderRadius: "10px",
          background: "#fff",
        }}
      >
        <h2 style={{ marginBottom: "20px" }}>
          CreekWatch Login
        </h2>

        <input
          type="text"
          placeholder="Enter username"
          value={username}
          onChange={(e) =>
            setUsername(e.target.value)
          }
          style={{
            width: "100%",
            padding: "10px",
            marginBottom: "15px",
          }}
        />
        <input
  type="password"
  placeholder="Enter password"
  value={password}
  onChange={(e) =>
    setPassword(e.target.value)
  }
  style={{
    width: "100%",
    padding: "10px",
    marginBottom: "15px",
  }}
/>

        <button
          type="submit"
          style={{
            width: "100%",
            padding: "10px",
            cursor: "pointer",
          }}
        >
          Login
        </button>

        <p
          style={{
            marginTop: "15px",
            fontSize: "14px",
          }}
        >
          Test Users:
<br />
Benji / benji123
<br />
Tashi / tashi123
<br />
Kushal / kushal123
<br />
Rahool / rahool123
        </p>
      </form>
    </div>
  );
}

export default LoginPage;