import { useState } from "react";
import { useEffect } from "react";

export default function App() {
  const [tickets, setTickets] = useState([]);
  const [title, setTitle] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [priority, setPriority] = useState("normal");
  const [highOnly, setHighOnly] = useState(false);  

  useEffect(() => {
    fetch("/api/tickets")
      .then(response => response.json())
      .then(data => setTickets(data))
      .catch(error => console.error(error));
  }, []);

  async function addTicket(title) {
    const response = await fetch("/api/tickets", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title, priority }),
    });

    if (!response.ok) return;
    
    const newTicket = await response.json();
    setTickets([...tickets, newTicket]);
    setTitle("");
    setPriority("normal");
  }

  async function changeStatus(id, newStatus) {
    const response = await fetch(`/api/tickets/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status: newStatus }),
    });

    if (!response.ok) return;

    const updatedTickets = tickets.map(ticket => {
      if (ticket.id === id) {
        return { ...ticket, status: newStatus };
      }
      return ticket;
    });
    setTickets(updatedTickets);
  }

  async function saveEdit() {
    const response = await fetch(`/api/tickets/${editingId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title, priority }),
    });

    if (!response.ok) return;

    const updatedTicket = await response.json();
    setTickets(current => current.map(ticket =>
      ticket.id === editingId ? updatedTicket : ticket
    ));
    setEditingId(null);
    setTitle(""); 
    setPriority("normal");
  }

  const visibleTickets = highOnly
    ? tickets.filter(ticket => ticket.priority === "high")
    : tickets;

  return <>
    <h1>Brukerstøtte</h1>

    <input
      value={title} 
      onChange={(e) => setTitle(e.target.value)} 
      placeholder="Sakstittel"
    />

    <label>
      Prioritet
      <select value={priority} onChange={event => setPriority(event.target.value)}>
        <option value="normal">Normal</option>
        <option value="high">Høy</option>
      </select>
    </label>

    <label>
      <input
        type="checkbox"
        checked={highOnly}
        onChange={event => setHighOnly(event.target.checked)}
      />
      Vis bare saker med høy prioritet
    </label>

    {editingId === null && (
      <button onClick={() => addTicket(title)}>
        Legg til ny sak
      </button>
    )}

    {editingId !== null && (
      <button onClick={saveEdit}>
        Lagre
      </button>
    )}

    {visibleTickets.map(ticket => (
      <p className="ticket-row" key={ticket.id}>
        {ticket.title} - {ticket.status}, {ticket.priority === "high" ? "Høy prioritet" : "Normal prioritet"}

        {ticket.status === "Ny" && (
          <button onClick={() => changeStatus(ticket.id, "Under behandling")}>
            Start behandling
          </button>
        )}  

        {ticket.status === "Under behandling" && (
          <button onClick={() => changeStatus(ticket.id, "Avsluttet")}>
            Avslutt sak
          </button>
        )}

        <button onClick={() => {
          setEditingId(ticket.id); 
          setTitle(ticket.title);
          setPriority(ticket.priority ?? "normal")}}>
          Rediger
        </button>
      </p>
    ))}
  </>
}