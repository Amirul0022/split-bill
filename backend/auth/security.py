import base64
import hashlib
import hmac
import os
import time

TOKEN_AGE = 7 * 24 * 60 * 60


def secret():
    value = os.getenv("SECRET_TOKEN", "")
    if len(value) < 16:
        raise RuntimeError("SECRET_TOKEN wajib diisi, minimal 16 karakter")
    return value.encode()


def _scrypt(password, salt):
    return hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1)


def hash_password(password):
    salt = os.urandom(16)
    return f"scrypt${salt.hex()}${_scrypt(password, salt).hex()}"


def check_password(password, stored):
    try:
        kind, salt, digest = stored.split("$")
        if kind != "scrypt":
            return False
        return hmac.compare_digest(_scrypt(password, bytes.fromhex(salt)), bytes.fromhex(digest))
    except ValueError:
        return False


def _sign(body):
    return hmac.new(secret(), body.encode(), hashlib.sha256).hexdigest()


def make_token(user_id, username, age=TOKEN_AGE):
    raw = f"{user_id}:{username}:{int(time.time()) + age}"
    body = base64.urlsafe_b64encode(raw.encode()).decode().rstrip("=")
    return f"{body}.{_sign(body)}"


def read_token(token):
    """Mengembalikan user_id, atau None jika token palsu atau kedaluwarsa."""
    try:
        body, signature = token.split(".")
        if not hmac.compare_digest(signature.encode(), _sign(body).encode()):
            return None
        raw = base64.urlsafe_b64decode(body + "=" * (-len(body) % 4)).decode()
        user_id, _, expires = raw.split(":")
        return int(user_id) if int(expires) > time.time() else None
    except ValueError:
        return None
