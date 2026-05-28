"""
Call Center Conversation Manager
Tracks conversation state, resolution confidence, and escalation needs
"""

import json
import uuid
from datetime import datetime
from pathlib import Path


class CallConversationManager:
    def __init__(self, call_logs_dir="call_logs"):
        """Initialize call conversation manager"""
        self.call_logs_dir = Path(call_logs_dir)
        self.call_logs_dir.mkdir(exist_ok=True)
        
        self.current_call = None
        self.attempt_count = 0
        self.max_attempts = 3  # Escalate after 3 failed attempts

    def start_call(self, customer_id, phone_number, language="en"):
        """
        Start a new call session
        
        Args:
            customer_id: Unique customer ID
            phone_number: Customer phone number
            language: Detected language (en, hi, mr)
            
        Returns:
            call dict with metadata
        """
        call_id = str(uuid.uuid4())[:8]
        
        self.current_call = {
            "call_id": call_id,
            "customer_id": customer_id,
            "phone_number": phone_number,
            "language": language,
            "started_at": datetime.now().isoformat(),
            "ended_at": None,
            "duration_seconds": 0,
            "transcripts": [],  # Full conversation
            "resolved_issues": [],
            "escalation_needed": False,
            "escalation_reason": None,
            "attempt_count": 0,
            "confidence_scores": [],  # Track confidence over time
            "summary": None
        }
        
        return self.current_call

    def add_turn(self, role, content, confidence=None, metadata=None):
        """
        Add user or AI turn to conversation
        
        Args:
            role: "customer" or "ai"
            content: Message/transcript text
            confidence: AI confidence (0-1) if applicable
            metadata: Additional data
        """
        if not self.current_call:
            raise Exception("No active call. Call start_call() first.")
        
        turn = {
            "role": role,
            "content": content,
            "timestamp": datetime.now().isoformat(),
            "confidence": confidence,
            "metadata": metadata or {}
        }
        
        self.current_call["transcripts"].append(turn)
        # Only increment attempt count for customer turns (user utterances).
        if role == "customer":
            # track repeats to detect looping
            last = self.current_call.get("last_customer")
            if last and last == content:
                self.current_call["repeat_count"] = self.current_call.get("repeat_count", 0) + 1
            else:
                self.current_call["repeat_count"] = 1
                self.current_call["last_customer"] = content
            self.current_call["attempt_count"] += 1
        
        if confidence is not None:
            self.current_call["confidence_scores"].append(confidence)

    def mark_issue_resolved(self, issue_type, details=None):
        """Mark an issue as resolved"""
        self.current_call["resolved_issues"].append({
            "type": issue_type,
            "details": details,
            "resolved_at": datetime.now().isoformat()
        })

    def set_escalation_needed(self, needed=True, reason=None):
        """Flag call for escalation"""
        self.current_call["escalation_needed"] = needed
        self.current_call["escalation_reason"] = reason

    def should_escalate(self):
        """Check if escalation conditions are met"""
        if self.current_call["escalation_needed"]:
            return True
        
        # Auto-escalate after max attempts
        if self.current_call["attempt_count"] >= self.max_attempts:
            avg_confidence = (
                sum(self.current_call["confidence_scores"]) / 
                len(self.current_call["confidence_scores"])
                if self.current_call["confidence_scores"] else 0
            )
            
            if avg_confidence < 0.6:  # Low confidence
                self.set_escalation_needed(True, "Low resolution confidence after multiple attempts")
                return True
        
        return False

    def end_call(self):
        """End current call and save data"""
        if not self.current_call:
            return None
        
        # Calculate duration
        start_time = datetime.fromisoformat(self.current_call["started_at"])
        end_time = datetime.now()
        duration = int((end_time - start_time).total_seconds())
        
        self.current_call["ended_at"] = end_time.isoformat()
        self.current_call["duration_seconds"] = duration
        
        # Save call log
        filename = self.call_logs_dir / f"{self.current_call['call_id']}.json"
        with open(filename, 'w', encoding='utf-8') as f:
            json.dump(self.current_call, f, indent=2, ensure_ascii=False)
        
        return self.current_call

    def get_call_transcript(self):
        """Get current call transcript as list of messages"""
        if not self.current_call:
            return []
        
        return [
            {
                "role": "user" if t["role"] == "customer" else "assistant",
                "content": t["content"]
            }
            for t in self.current_call["transcripts"]
        ]

    def get_call_summary(self):
        """Get summary of current call"""
        if not self.current_call:
            return None
        
        avg_confidence = (
            sum(self.current_call["confidence_scores"]) / 
            len(self.current_call["confidence_scores"])
            if self.current_call["confidence_scores"] else 0.5
        )
        
        return {
            "call_id": self.current_call["call_id"],
            "customer_id": self.current_call["customer_id"],
            "duration": self.current_call["duration_seconds"],
            "language": self.current_call["language"],
            "total_turns": len(self.current_call["transcripts"]),
            "resolved_issues": len(self.current_call["resolved_issues"]),
            "average_confidence": round(avg_confidence, 2),
            "escalation_needed": self.current_call["escalation_needed"],
            "escalation_reason": self.current_call["escalation_reason"]
        }


class CallMetricsTracker:
    """Track call center metrics"""
    
    def __init__(self, metrics_file="call_metrics.json"):
        self.metrics_file = Path(metrics_file)
        self.metrics = self._load_metrics()

    def _load_metrics(self):
        """Load existing metrics or create new"""
        if self.metrics_file.exists():
            with open(self.metrics_file, 'r') as f:
                return json.load(f)
        
        return {
            "total_calls": 0,
            "escalated_calls": 0,
            "avg_call_duration": 0,
            "avg_confidence": 0,
            "languages": {},
            "resolution_rate": 0
        }

    def update_with_call(self, call):
        """Update metrics with completed call data"""
        self.metrics["total_calls"] += 1
        
        if call.get("escalation_needed"):
            self.metrics["escalated_calls"] += 1
        
        # Update language stats
        lang = call.get("language", "en")
        if lang not in self.metrics["languages"]:
            self.metrics["languages"][lang] = 0
        self.metrics["languages"][lang] += 1
        
        # Recalculate averages
        resolution_rate = 1.0 if not call.get("escalation_needed") else 0.0
        self.metrics["resolution_rate"] = (
            (self.metrics["resolution_rate"] * (self.metrics["total_calls"] - 1) + resolution_rate) /
            self.metrics["total_calls"]
        )
        
        self._save_metrics()

    def _save_metrics(self):
        """Save metrics to file"""
        with open(self.metrics_file, 'w') as f:
            json.dump(self.metrics, f, indent=2)

    def get_metrics(self):
        """Get current metrics"""
        return self.metrics
