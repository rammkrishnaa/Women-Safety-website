import React, { useState } from "react";
import { AlertTriangle, ShieldCheck, Lock, User, Phone } from "lucide-react";

function App() {
  const [view, setView] = useState("login");
  const [currentUser, setCurrentUser] = useState(null);
  const [isSending, setIsSending] = useState(false);

  const [loginData, setLoginData] = useState({ username: "", password: "" });
  const [regData, setRegData] = useState({
    name: "", username: "", password: "", phoneNumber: "", contacts: ["", "", "", "", ""]
  });

  const handleContactChange = (index, val) => {
    const updated = [...regData.contacts];
    updated[index] = val;
    setRegData({ ...regData, contacts: updated });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    const res = await fetch("http://localhost:5000/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(regData),
    });
    const data = await res.json();
    if (res.ok) {
      alert(data.message);
      setView("login");
    } else {
      alert(data.error);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    const res = await fetch("http://localhost:5000/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(loginData),
    });
    const data = await res.json();
    if (res.ok) {
      setCurrentUser(data.user);
      setView("dashboard");
    } else {
      alert(data.error);
    }
  };

  const handleSOSClick = () => {
    setIsSending(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const res = await fetch("http://localhost:5000/api/sos", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              username: currentUser.username,
              location: { lat: latitude, lng: longitude }
            }),
          });
          const data = await res.json();
          alert(data.message);
        } catch (err) {
          alert("Network connection error.");
        } finally {
          setIsSending(false);
        }
      },
      (err) => {
        alert("Location access denied! Fix browser permissions to trigger SOS.");
        setIsSending(false);
      }
    );
  };

  if (view === "login") {
    return (
      <div style={styles.cardContainer}>
        <div style={styles.card}>
          <h2><ShieldCheck style={{inlineSize: '24px'}} /> Guard Login</h2>
          <form onSubmit={handleLogin} style={styles.form}>
            <input type="text" placeholder="Username" required onChange={(e) => setLoginData({...loginData, username: e.target.value})} style={styles.input}/>
            <input type="password" placeholder="Password" required onChange={(e) => setLoginData({...loginData, password: e.target.value})} style={styles.input}/>
            <button type="submit" style={styles.btnPrimary}>Login</button>
          </form>
          <p>New user? <span onClick={() => setView("register")} style={styles.link}>Register Identity</span></p>
        </div>
      </div>
    );
  }

  if (view === "register") {
    return (
      <div style={styles.cardContainer}>
        <div style={styles.card}>
          <h2>Identity Registry</h2>
          <form onSubmit={handleRegister} style={styles.form}>
            <input type="text" placeholder="Full Name" required onChange={(e) => setRegData({...regData, name: e.target.value})} style={styles.input}/>
            <input type="text" placeholder="Choose Username" required onChange={(e) => setRegData({...regData, username: e.target.value})} style={styles.input}/>
            <input type="password" placeholder="Secure Password" required onChange={(e) => setRegData({...regData, password: e.target.value})} style={styles.input}/>
            <input type="text" placeholder="Your Phone Number" required onChange={(e) => setRegData({...regData, phoneNumber: e.target.value})} style={styles.input}/>
            
            <h4 style={{margin: '10px 0 5px'}}>Family Contact Numbers (5)</h4>
            {regData.contacts.map((contact, idx) => (
              <input key={idx} type="text" placeholder={`Contact Ring ${idx + 1}`} required value={contact} onChange={(e) => handleContactChange(idx, e.target.value)} style={styles.inputCompact}/>
            ))}
            
            <button type="submit" style={styles.btnPrimary}>Register Profile</button>
          </form>
          <p>Already registered? <span onClick={() => setView("login")} style={styles.link}>Login instead</span></p>
        </div>
      </div>
    );
  }

  if (view === "dashboard") {
    return (
      <div style={styles.dashboardContainer}>
        <div style={{textAlign: "right", inlineSize: "100%", maxBlockSize: "40px"}}>
          <button onClick={() => { setView("login"); setCurrentUser(null); }} style={styles.btnDanger}>Logout</button>
        </div>
        <h2>Welcome Shield, {currentUser.name}</h2>
        <p style={{color: '#666'}}>Configured Emergency Contacts: {currentUser.contacts.filter(Boolean).length} Active Targets</p>
        
        <div style={{marginBlockStart: "50px"}}>
          <button onClick={handleSOSClick} disabled={isSending} style={{
            ...styles.sosButton,
            backgroundColor: isSending ? "#94a3b8" : "#dc2626",
            boxShadow: isSending ? "none" : "0 20px 30px rgba(220, 38, 38, 0.4)"
          }}>
            <AlertTriangle size={64} color="#fff" />
            <span style={{fontSize: "24px", fontWeight: "bold", display: "block", marginBlockStart: "10px"}}>
              {isSending ? "BROADCASTING..." : "TRIGGER SOS"}
            </span>
          </button>
        </div>
      </div>
    );
  }
}

const styles = {
  cardContainer: { display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", backgroundColor: "#f8fafc", padding: "20px" },
  card: { padding: "30px", borderStyle: "solid", borderWidth: "1px", borderColor: "#e2e8f0", borderRadius: "12px", backgroundColor: "#fff", maxInlineSize: "420px", inlineSize: "100%", boxShadow: "0 10px 15px -3px rgba(0,0,0,0.05)" },
  form: { display: "flex", flexDirection: "column", gap: "12px", marginBlock: "20px" },
  input: { padding: "12px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "14px" },
  inputCompact: { padding: "8px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px" },
  btnPrimary: { padding: "12px", borderRadius: "6px", backgroundColor: "#2563eb", color: "#fff", border: "none", cursor: "pointer", fontWeight: "bold" },
  btnDanger: { padding: "6px 12px", borderRadius: "6px", backgroundColor: "#ef4444", color: "#fff", border: "none", cursor: "pointer" },
  link: { color: "#2563eb", cursor: "pointer", textDecoration: "underline" },
  dashboardContainer: { display: "flex", flexDirection: "column", alignItems: "center", minHeight: "100vh", padding: "40px", backgroundColor: "#fef2f2" },
  sosButton: { inlineSize: "240px", blockSize: "240px", borderRadius: "50%", border: "8px solid #fecaca", cursor: "pointer", transition: "all 0.2s ease-in-out" }
};

export default App;