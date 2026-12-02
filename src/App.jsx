import { useState } from "react";
import { useEffect } from "react";

export default function App() {
  const [tickets, setTickets] = useState([]);
  const [title, setTitle] = useState("");
  const [editingId, setEditingId] = useState(null);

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
      body: JSON.stringify({ title }),
    });

    if (!response.ok) return;
    
    const newTicket = await response.json();
    setTickets([...tickets, newTicket]);
    setTitle("");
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
      body: JSON.stringify({ title }),
    });

    if (!response.ok) return;

    const updatedTickets = tickets.map(ticket => {
      if (ticket.id === editingId) {
        return { ...ticket, title };
      }
      return ticket;
    })
    setTickets(updatedTickets);
    setEditingId(null);
    setTitle(""); 
  }


  return <>
    <h1>Brukerstøtte</h1>

    <input
      value={title} 
      onChange={(e) => setTitle(e.target.value)} 
      placeholder="Sakstittel"
    />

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

    {tickets.map(ticket => (
      <p className="ticket-row" key={ticket.id}>
        {ticket.title} - {ticket.status}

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
          setTitle(ticket.title)}}>
          Rediger
        </button>
      </p>
    ))}
  </>
}