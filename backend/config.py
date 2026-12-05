import os
from dotenv import load_dotenv

load_dotenv()

database_url = os.environ.get('DATABASE_URL') or 'sqlite:///propertyconnect.db'
if database_url.startswith('postgres://'):
    database_url = database_url.replace(
        'postgres://', 'postgresql+psycopg2://', 1
    )
elif database_url.startswith('postgresql://'):
    database_url = database_url.replace(
        'postgresql://', 'postgresql+psycopg2://', 1
    )
elif database_url.startswith('postgresql+psycopg://'):
    database_url = database_url.replace(
        'postgresql+psycopg://', 'postgresql+psycopg2://', 1
    )


class Config:
    APP_ENV = os.environ.get('APP_ENV', 'development').lower()
    SECRET_KEY = os.environ.get('SECRET_KEY') or (
        None if APP_ENV == 'production' else 'dev-secret-key'
    )
    JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY') or (
        None if APP_ENV == 'production' else 'jwt-secret-key'
    )
    SQLALCHEMY_DATABASE_URI = database_url
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    JWT_ACCESS_TOKEN_EXPIRES = 86400  # 24 hours
    CORS_ORIGINS = [
        origin.strip()
        for origin in os.environ.get(
            'CORS_ORIGINS', 'http://localhost:5173'
        ).split(',')
        if origin.strip()
    ]
    
    # Cloudinary configuration
    CLOUDINARY_CLOUD_NAME = os.environ.get('CLOUDINARY_CLOUD_NAME')
    CLOUDINARY_API_KEY = os.environ.get('CLOUDINARY_API_KEY')
    CLOUDINARY_API_SECRET = os.environ.get('CLOUDINARY_API_SECRET')
