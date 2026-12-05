from flask import Flask, jsonify
from flask_cors import CORS
import cloudinary
from config import Config
from extensions import db, migrate, jwt
from sqlalchemy import text
from routes.auth import auth_bp
from routes.properties import property_bp
from routes.viewing_requests import viewing_bp
from routes.messages import message_bp
from routes.saved_properties import saved_bp
from routes.admin import admin_bp

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    if app.config['APP_ENV'] == 'production':
        missing_secrets = [
            name for name in ('SECRET_KEY', 'JWT_SECRET_KEY')
            if not app.config[name]
        ]
        if missing_secrets:
            raise RuntimeError(
                f"Missing required production secrets: {', '.join(missing_secrets)}"
            )

    cloudinary_credentials = (
        app.config['CLOUDINARY_CLOUD_NAME'],
        app.config['CLOUDINARY_API_KEY'],
        app.config['CLOUDINARY_API_SECRET'],
    )
    if all(cloudinary_credentials):
        cloudinary.config(
            cloud_name=cloudinary_credentials[0],
            api_key=cloudinary_credentials[1],
            api_secret=cloudinary_credentials[2],
            secure=True,
        )
    
    # Initialize extensions
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)
    CORS(app, resources={
        r'/api/*': {'origins': app.config['CORS_ORIGINS']}
    })
    
    # Register blueprints
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(property_bp, url_prefix='/api/properties')
    app.register_blueprint(viewing_bp, url_prefix='/api/viewing-requests')
    app.register_blueprint(message_bp, url_prefix='/api/messages')
    app.register_blueprint(saved_bp, url_prefix='/api/saved')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')
    
    @app.get('/api/health')
    def health_check():
        db.session.execute(text('SELECT 1'))
        return jsonify({'status': 'ok'})

    return app

app = create_app()

if __name__ == '__main__':
    app.run(debug=False, port=5000)
