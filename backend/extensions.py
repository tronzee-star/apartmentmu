from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_jwt_extended import JWTManager, get_jwt_identity

db = SQLAlchemy()
migrate = Migrate()
jwt = JWTManager()


def get_current_user_id():
    return int(get_jwt_identity())
