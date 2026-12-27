from data_access.models import User


class UserRepository:
    def __init__(self, db):
        self.db = db

    def get(self, user_id):
        return self.db.get(User, user_id)

    def find(self, username):
        return self.db.query(User).filter_by(username=username).first()

    def add(self, username, password_hash):
        user = User(username=username, password_hash=password_hash)
        self.db.add(user)
        self.db.commit()
        return user
