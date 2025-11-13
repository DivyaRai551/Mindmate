from db import db

print("Databases:", db.name)
print("Collections:", db.list_collection_names())
print("✅ MongoDB connection is working fine!")
