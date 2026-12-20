"""Password hashing with scrypt (part of Python, no extra package).

Kept separate from auth.py so scripts/hash_password.py can use it
before the admin values exist in .env.
"""

import base64
import hashlib
import hmac
import secrets


# --- Passwords -------------------------------------------------------------
# Format: scrypt:N:r:p:salt:hash (salt and hash base64-encoded).
# ":" is used as separator because "$" would be read as a variable in .env.

SCRYPT_N, SCRYPT_R, SCRYPT_P = 2**14, 8, 1


def _b64(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).decode()


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    digest = hashlib.scrypt(password.encode(), salt=salt, n=SCRYPT_N, r=SCRYPT_R, p=SCRYPT_P)
    return f"scrypt:{SCRYPT_N}:{SCRYPT_R}:{SCRYPT_P}:{_b64(salt)}:{_b64(digest)}"


def verify_password(password: str, stored: str) -> bool:
    try:
        scheme, n, r, p, salt, expected = stored.split(":")
        if scheme != "scrypt":
            return False
        digest = hashlib.scrypt(
            password.encode(),
            salt=base64.urlsafe_b64decode(salt),
            n=int(n),
            r=int(r),
            p=int(p),
        )
    except ValueError:
        return False
    # compare_digest takes the same time whether the first or the last byte differs,
    # so an attacker cannot guess the hash byte by byte from response times.
    return hmac.compare_digest(digest, base64.urlsafe_b64decode(expected))
