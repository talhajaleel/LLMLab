import sqlite3
import json
from datetime import datetime
from typing import List, Dict, Any, Optional
from pathlib import Path


class Database:
    """SQLite database for storing experiments."""
    
    def __init__(self, db_path: str = "experiments.db"):
        self.db_path = db_path
        self._init_db()
    
    def _init_db(self):
        """Initialize database schema."""
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS experiments (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    prompt TEXT NOT NULL,
                    model TEXT NOT NULL,
                    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                    results TEXT NOT NULL
                )
            """)
            conn.commit()
    
    def save_experiment(
        self,
        prompt: str,
        model: str,
        results: List[Dict[str, Any]]
    ) -> int:
        """
        Save an experiment to the database.
        
        Returns:
            The ID of the saved experiment
        """
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()
            cursor.execute(
                """
                INSERT INTO experiments (prompt, model, results)
                VALUES (?, ?, ?)
                """,
                (prompt, model, json.dumps(results))
            )
            conn.commit()
            return cursor.lastrowid
    
    def get_experiments(self, limit: int = 50, offset: int = 0) -> List[Dict[str, Any]]:
        """
        Retrieve experiments with pagination.
        """
        with sqlite3.connect(self.db_path) as conn:
            conn.row_factory = sqlite3.Row
            cursor = conn.cursor()
            cursor.execute(
                """
                SELECT id, prompt, model, timestamp, results
                FROM experiments
                ORDER BY timestamp DESC
                LIMIT ? OFFSET ?
                """,
                (limit, offset)
            )
            
            experiments = []
            for row in cursor.fetchall():
                experiments.append({
                    "id": row["id"],
                    "prompt": row["prompt"],
                    "model": row["model"],
                    "timestamp": row["timestamp"],
                    "results": json.loads(row["results"])
                })
            
            return experiments
    
    def get_experiment(self, experiment_id: int) -> Optional[Dict[str, Any]]:
        """
        Retrieve a specific experiment by ID.
        """
        with sqlite3.connect(self.db_path) as conn:
            conn.row_factory = sqlite3.Row
            cursor = conn.cursor()
            cursor.execute(
                """
                SELECT id, prompt, model, timestamp, results
                FROM experiments
                WHERE id = ?
                """,
                (experiment_id,)
            )
            
            row = cursor.fetchone()
            if row:
                return {
                    "id": row["id"],
                    "prompt": row["prompt"],
                    "model": row["model"],
                    "timestamp": row["timestamp"],
                    "results": json.loads(row["results"])
                }
            
            return None
    
    def delete_experiment(self, experiment_id: int) -> bool:
        """
        Delete an experiment by ID.
        
        Returns:
            True if deleted, False if not found
        """
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()
            cursor.execute("DELETE FROM experiments WHERE id = ?", (experiment_id,))
            conn.commit()
            return cursor.rowcount > 0

