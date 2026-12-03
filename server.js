import express from "express";
import { DatabaseSync } from "node:sqlite";

const app = express();
app.use(express.json());
const db = new DatabaseSync("tickets.db");

db.exec(`
    CREATE TABLE IF NOT EXISTS tickets (
        id INTEGER PRIMARY KEY,
        title TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'Ny'
    )
`);

// legg til prioritet i databaser som ble opprettet før denne endringen
const columns = db.prepare("PRAGMA table_info(tickets)").all();
const hasPriority = columns.some(column => column.name === "priority");

if (!hasPriority) {
    db.exec("ALTER TABLE tickets ADD COLUMN priority TEXT NOT NULL DEFAULT 'normal'");
}

app.get("/api/health", (req, res) => {
    res.json({ ok: true });
});

app.get("/api/tickets", (req, res) => {
    const tickets = db.prepare(
    "SELECT id, title, status, priority FROM tickets ORDER BY id"
    ).all();
    res.json(tickets);
})

app.post("/api/tickets", (req, res) => {
    const title = req.body?.title;

    if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({ error: "Skriv inn en sakstittel" });
    }

    // sett inn tittelen som en parameter i sql spørringen
    const priority = req.body?.priority ?? "normal";

    if (priority !== "normal" && priority !== "high") {
        return res.status(400).json({ error: "ugyldig prioritet" });
    }

    const ticket = db.prepare(
        "INSERT INTO tickets (title, priority) VALUES (?, ?) RETURNING id, title, status, priority"
    ).get(title.trim(), priority);

    res.status(201).json(ticket);
});

app.patch("/api/tickets/:id", (req, res) => {
    const id = Number(req.params.id);
    const status = req.body?.status;
    const title = req.body?.title;
    const priority = req.body?.priority;

    if(priority !== undefined && priority !== "normal" && priority !== "high") {
        return res.status(400).json({ error: "Ugyldig prioritet" });
    }

    const updatedTicket = db.prepare(`
        UPDATE tickets
        SET title = COALESCE(?, title),
            status = COALESCE(?, status),
            priority = COALESCE(?, priority)
        WHERE id = ?
        RETURNING id, title, status, priority 
    `).get(title ?? null, status ?? null, priority ?? null, id);

    if (!updatedTicket) {
        return res.status(404).json({ error: "Fant ikke saken" });
    }
    
    res.json(updatedTicket);
});

app.listen(3001, "127.0.0.1");