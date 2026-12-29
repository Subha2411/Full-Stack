import React, { useState } from "react";
import "./Login.css";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [usernameError, setUsernameError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [message, setMessage] = useState("");

  function handleUsername(event) {
    setUsername(event.target.value);
    setUsernameError("");
    setMessage("");
  }

  function handlePassword(event) {
    setPassword(event.target.value);
    setPasswordError("");
    setMessage("");
  }

  function handleSubmit(event) {
    event.preventDefault();

    let usernameMessage = "";
    let passwordMessage = "";

    if (username.trim() === "") {
      usernameMessage = "Email or username is required.";
    } else if (username.indexOf("@") !== -1) {
      if (username.indexOf(".") === -1) {
        usernameMessage = "Enter a valid email address.";
      }
    } else if (username.length < 3) {
      usernameMessage = "Username must be at least 3 characters.";
    }

    if (password === "") {
      passwordMessage = "Password is required.";
    } else if (password.length < 6) {
      passwordMessage = "Password must be at least 6 characters.";
    }

    setUsernameError(usernameMessage);
    setPasswordError(passwordMessage);

    if (usernameMessage === "" && passwordMessage === "") {
      setMessage("Login details are valid.");
    } else {
      setMessage("");
    }
  }

  return (
    <div className="login-page">
      <form className="login-form" onSubmit={handleSubmit}>
        <h2>Login</h2>

        <label> Email or Username </label>
        <input
          type="text"
          value={username}
          onChange={handleUsername}
          placeholder="Enter email or username"
        />
        {usernameError !== "" && <p className="error">{usernameError}</p>}

        <label> Password </label>
        <input
          type="password"
          value={password}
          onChange={handlePassword}
          placeholder="Enter password"
        />
        {passwordError !== "" && <p className="error">{passwordError}</p>}

        {message !== "" && <p className="success">{message}</p>}

        <button type="submit">Login</button>
      </form>
    </div>
  );
}

export default Login;
