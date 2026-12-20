"""Create the admin login values for .env.

Run from the project root:  python -m scripts.hash_password
It asks for the password (not shown while typing) and prints the lines
to paste into .env. The password itself is never saved anywhere.
"""

import getpass
import secrets

from passwords import hash_password


def main() -> None:
    password = getpass.getpass("Admin password (min. 12 characters): ")
    if len(password) < 12:
        raise SystemExit("Too short: use at least 12 characters.")
    if password != getpass.getpass("Repeat the password: "):
        raise SystemExit("The passwords do not match.")

    print("\nPaste these lines into .env (and choose the admin email):\n")
    print("ADMIN_EMAIL=realtor@example.com")
    print(f"ADMIN_PASSWORD_HASH={hash_password(password)}")
    print(f"AUTH_SECRET_KEY={secrets.token_urlsafe(32)}")


if __name__ == "__main__":
    main()
