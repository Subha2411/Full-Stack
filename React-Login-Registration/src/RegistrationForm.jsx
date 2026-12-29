import React, { useState } from "react";
import "./RegistrationForm.css";

function RegistrationForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [gender, setGender] = useState("");
  const [country, setCountry] = useState("");
  const [agree, setAgree] = useState(false);
  const [message, setMessage] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    if (fullName === "") {
      setMessage("Full name is required.");
    } else if (email === "") {
      setMessage("Email address is required.");
    } else if (email.indexOf("@") === -1 || email.indexOf(".") === -1) {
      setMessage("Enter a valid email address.");
    } else if (phone === "") {
      setMessage("Phone number is required.");
    } else if (phone.length < 10) {
      setMessage("Phone number must have at least 10 digits.");
    } else if (password === "") {
      setMessage("Password is required.");
    } else if (password.length < 6) {
      setMessage("Password must have at least 6 characters.");
    } else if (confirmPassword === "") {
      setMessage("Please confirm your password.");
    } else if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
    } else if (gender === "") {
      setMessage("Please select a gender.");
    } else if (country === "") {
      setMessage("Please select your country.");
    } else if (!agree) {
      setMessage("Please accept the terms and conditions.");
    } else {
      setMessage("Registration details are valid.");
    }
  }

  return (
    <div className="registration-page">
      <form className="registration-form" onSubmit={handleSubmit}>
        <h2>Registration Form</h2>

        <label>Full Name</label>
        <input
          type="text"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          placeholder="Enter full name"
        />

        <label>Email Address</label>
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Enter email address"
        />

        <label>Phone Number</label>
        <input
          type="tel"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          placeholder="Enter phone number"
        />

        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Enter password"
        />

        <label>Confirm Password</label>
        <input
          type="password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          placeholder="Confirm password"
        />

        <label>Gender</label>
        <div className="radio-group">
          <label>
            <input
              type="radio"
              name="gender"
              value="Male"
              checked={gender === "Male"}
              onChange={(event) => setGender(event.target.value)}
            />
            Male
          </label>
          <label>
            <input
              type="radio"
              name="gender"
              value="Female"
              checked={gender === "Female"}
              onChange={(event) => setGender(event.target.value)}
            />
            Female
          </label>
          <label>
            <input
              type="radio"
              name="gender"
              value="Other"
              checked={gender === "Other"}
              onChange={(event) => setGender(event.target.value)}
            />
            Other
          </label>
        </div>

        <label>Country</label>
        <select
          value={country}
          onChange={(event) => setCountry(event.target.value)}
        >
          <option value="">Select country</option>
          <option value="India">India</option>
          <option value="United States">United States</option>
          <option value="United Kingdom">United Kingdom</option>
          <option value="Other">Other</option>
        </select>

        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={agree}
            onChange={(event) => setAgree(event.target.checked)}
          />
          I accept the terms and conditions
        </label>

        {message !== "" && <p className="form-message">{message}</p>}

        <button type="submit">Submit</button>
      </form>
    </div>
  );
}

export default RegistrationForm;
