"""
Call Center Escalation Service
Handles call transfer to human agents with AI-generated summaries
"""

import json
import uuid
from datetime import datetime
from pathlib import Path

from services.llm_service import get_conversation_summary


class CallEscalationService:
    def __init__(self, tickets_dir="call_tickets"):
        """Initialize call escalation service"""
        self.tickets_dir = Path(tickets_dir)
        self.tickets_dir.mkdir(exist_ok=True)

    async def escalate_call(self, call_data, customer_info=None, reason="Needs human assistance"):
        """
        Escalate call to human agent with summary.

        Args:
            call_data: Call session from ConversationManager
            customer_info: Customer details
            reason: Escalation reason
        Returns:
            ticket dict with summary
        """
        ticket_id = f"CALL-{str(uuid.uuid4())[:8].upper()}"

        transcripts = [
            {"role": t["role"], "content": t["content"]}
            for t in call_data.get("transcripts", [])
        ]

        summary = await get_conversation_summary(transcripts, customer_info)

        ticket = {
            "ticket_id": ticket_id,
            "call_id": call_data.get("call_id"),
            "customer_id": call_data.get("customer_id"),
            "phone_number": call_data.get("phone_number"),
            "customer_info": customer_info or {},
            "created_at": datetime.now().isoformat(),
            "language": call_data.get("language", "en"),
            "reason": reason,
            "summary": summary,
            "call_transcripts": transcripts,
            "duration": call_data.get("duration_seconds", 0),
            "resolved_issues": call_data.get("resolved_issues", []),
            "attempt_count": call_data.get("attempt_count", 0),
            "status": "pending",
            "priority": self._calculate_priority(call_data, reason),
            "assigned_to": None,
            "assigned_at": None,
            "resolved_at": None,
            "resolution_notes": None,
        }

        self._save_ticket(ticket)
        return ticket

    def _calculate_priority(self, call_data, reason):
        """Calculate priority level"""
        high_priority_keywords = [
            "fraud", "security", "urgent", "blocked",
            "emergency", "critical", "hack", "stolen",
            "lost card", "suspicious", "security breach",
        ]

        reason_lower = reason.lower()
        transcripts_text = " ".join(
            t["content"].lower() for t in call_data.get("transcripts", [])
        )
        full_text = f"{reason_lower} {transcripts_text}"

        if any(keyword in full_text for keyword in high_priority_keywords):
            return "high"

        if call_data.get("attempt_count", 0) >= 3:
            return "medium"

        return "low"

    def _save_ticket(self, ticket):
        """Save ticket to file"""
        filename = self.tickets_dir / f"{ticket['ticket_id']}.json"
        with open(filename, "w", encoding="utf-8") as f:
            json.dump(ticket, f, indent=2, ensure_ascii=False)
        return str(filename)

    def get_ticket(self, ticket_id):
        """Retrieve ticket by ID"""
        filename = self.tickets_dir / f"{ticket_id}.json"
        if not filename.exists():
            return None
        with open(filename, "r", encoding="utf-8") as f:
            return json.load(f)

    def assign_ticket(self, ticket_id, agent_id, agent_name):
        """Assign ticket to human agent"""
        ticket = self.get_ticket(ticket_id)
        if not ticket:
            return None
        ticket["status"] = "assigned"
        ticket["assigned_to"] = {"id": agent_id, "name": agent_name}
        ticket["assigned_at"] = datetime.now().isoformat()
        self._save_ticket(ticket)
        return ticket

    def complete_ticket(self, ticket_id, resolution_notes, agent_id=None):
        """Mark ticket as completed"""
        ticket = self.get_ticket(ticket_id)
        if not ticket:
            return None
        ticket["status"] = "completed"
        ticket["resolution_notes"] = resolution_notes
        ticket["resolved_at"] = datetime.now().isoformat()
        self._save_ticket(ticket)
        return ticket

    def get_pending_tickets(self, filter_priority=None, filter_language=None):
        """Get pending tickets with optional filtering"""
        tickets = []
        for filename in self.tickets_dir.glob("CALL-*.json"):
            with open(filename, "r", encoding="utf-8") as f:
                ticket = json.load(f)
            if ticket.get("status") != "pending":
                continue
            if filter_priority and ticket.get("priority") != filter_priority:
                continue
            if filter_language and ticket.get("language") != filter_language:
                continue
            tickets.append(ticket)

        priority_order = {"high": 0, "medium": 1, "low": 2}
        tickets.sort(
            key=lambda x: (
                priority_order.get(x.get("priority", "low"), 3),
                x.get("created_at"),
            )
        )
        return tickets

    def get_agent_dashboard(self):
        """Get call center dashboard stats"""
        stats = {
            "total_pending": 0,
            "high_priority": 0,
            "medium_priority": 0,
            "low_priority": 0,
            "by_language": {},
            "agents_assigned": set(),
        }

        for filename in self.tickets_dir.glob("CALL-*.json"):
            with open(filename, "r", encoding="utf-8") as f:
                ticket = json.load(f)
            if ticket.get("status") == "pending":
                stats["total_pending"] += 1
                priority = ticket.get("priority", "low")
                stats[f"{priority}_priority"] += 1
                lang = ticket.get("language", "en")
                stats["by_language"][lang] = stats["by_language"].get(lang, 0) + 1
            if ticket.get("assigned_to"):
                stats["agents_assigned"].add(ticket["assigned_to"].get("name", "Unknown"))

        stats["agents_assigned"] = len(stats["agents_assigned"])
        return stats
