from utils import hash_pw, verify_pw, make_token, decode_token

# Test password hashing
plain_pw = "MySecurePassword123"
hashed_pw = hash_pw(plain_pw)
print("Hashed Password:", hashed_pw)
print("Password Matches:", verify_pw(plain_pw, hashed_pw))

# Test JWT
token = make_token("123", "divya@example.com")
print("Generated Token:", token)

decoded = decode_token(token)
print("Decoded Token Data:", decoded)
