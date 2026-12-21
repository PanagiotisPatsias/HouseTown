"""Limits wrong passwords per IP address, so nobody can guess the admin password
by trying thousands of times.

After MAX_FAILURES wrong attempts within WINDOW, that IP must wait until the
oldest of those attempts is older than WINDOW. A correct login clears the count.

The counts live in memory: they reset when the backend restarts, and they are
per process. That fits this site (one backend process); with several servers
they would have to move to a shared store such as Redis.
"""

import math
import threading
import time
from collections import deque

MAX_FAILURES = 5
WINDOW_SECONDS = 15 * 60


class LoginLimiter:
    def __init__(self, max_failures: int = MAX_FAILURES, window_seconds: float = WINDOW_SECONDS, clock=time.monotonic):
        self.max_failures = max_failures
        self.window = window_seconds
        self.clock = clock  # replaceable in tests, so they don't have to wait 15 minutes
        self._failures: dict[str, deque[float]] = {}
        # FastAPI runs normal (non-async) endpoints in several threads at once.
        self._lock = threading.Lock()

    def _recent(self, key: str, now: float) -> deque[float]:
        """The failure times of this key inside the window (older ones are dropped)."""
        times = self._failures.get(key)
        if times is None:
            return deque()
        while times and now - times[0] >= self.window:
            times.popleft()
        if not times:
            del self._failures[key]
        return times

    def retry_after(self, key: str) -> int | None:
        """Seconds this key must wait before trying again, or None if it may try now."""
        with self._lock:
            now = self.clock()
            times = self._recent(key, now)
            if len(times) < self.max_failures:
                return None
            return max(1, math.ceil(self.window - (now - times[0])))

    def record_failure(self, key: str) -> None:
        with self._lock:
            now = self.clock()
            self._recent(key, now)
            self._failures.setdefault(key, deque()).append(now)
            # Forget IPs that stopped trying, so memory doesn't grow forever.
            if len(self._failures) > 10_000:
                for old_key in list(self._failures):
                    self._recent(old_key, now)

    def reset(self, key: str) -> None:
        with self._lock:
            self._failures.pop(key, None)


login_limiter = LoginLimiter()
