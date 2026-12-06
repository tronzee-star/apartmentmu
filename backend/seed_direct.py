from app import app, db
from models import User, Property

DEMO_LANDLORDS = [
    ('landlord1@example.com', 'John Landlord', '+254712345678'),
    ('landlord2@example.com', 'Mary Landlord', '+254712345679'),
    ('landlord3@example.com', 'Peter Landlord', '+254712345680'),
]

DEMO_TENANTS = [
    ('tenant1@example.com', 'Alice Tenant', '+254723456789'),
    ('tenant2@example.com', 'Bob Tenant', '+254723456790'),
    ('tenant3@example.com', 'Carol Tenant', '+254723456791'),
    ('tenant4@example.com', 'David Tenant', '+254723456792'),
    ('tenant5@example.com', 'Eve Tenant', '+254723456793'),
]

DEMO_PROPERTIES = [
    {
        'title': 'Messaging Demo - Mukuyu Apartment',
        'property_type': 'Apartment',
        'location': 'Mukuyu',
        'address': '1 Main St, Mukuyu',
        'monthly_rent': 20000,
        'deposit': 20000,
    },
    {
        'title': 'Messaging Demo - Town House',
        'property_type': 'House',
        'location': 'Town',
        'address': '2 Kenyatta Ave, Town',
        'monthly_rent': 30000,
        'deposit': 30000,
    },
    {
        'title': 'Messaging Demo - Pioneer Studio',
        'property_type': 'Studio',
        'location': 'Pioneer',
        'address': '3 Muringa Rd, Pioneer',
        'monthly_rent': 15000,
        'deposit': 15000,
    },
]


def get_or_create_user(email, full_name, phone_number, user_type):
    user = User.query.filter_by(email=email).first()
    if user:
        if user.user_type != user_type:
            raise ValueError(f'{email} exists but is not a {user_type} account')
        return user, False

    user = User(
        email=email,
        full_name=full_name,
        phone_number=phone_number,
        user_type=user_type,
        is_verified=True
    )
    user.set_password('password123')
    db.session.add(user)
    db.session.flush()
    return user, True


def seed_database():
    with app.app_context():
        if db.engine.dialect.name != 'sqlite':
            raise RuntimeError(
                'Demo accounts and listings can only be seeded into a local SQLite database.'
            )
        db.create_all()

        landlords = []
        for email, full_name, phone_number in DEMO_LANDLORDS:
            landlord, created = get_or_create_user(
                email, full_name, phone_number, 'landlord'
            )
            landlords.append(landlord)
            if created:
                print(f'Created landlord: {landlord.email} / password123')
            else:
                print(f'Using existing landlord (password unchanged): {landlord.email}')

        for email, full_name, phone_number in DEMO_TENANTS:
            tenant, created = get_or_create_user(
                email, full_name, phone_number, 'tenant'
            )
            if created:
                print(f'Created tenant: {tenant.email} / password123')
            else:
                print(f'Using existing tenant (password unchanged): {tenant.email}')

        for landlord, property_data in zip(landlords, DEMO_PROPERTIES):
            property_record = Property.query.filter_by(
                landlord_id=landlord.id,
                title=property_data['title']
            ).first()
            if property_record:
                print(f'Using existing listing: {property_record.title}')
                continue

            property_record = Property(
                landlord_id=landlord.id,
                title=property_data['title'],
                description=(
                    'Example listing for testing tenant and landlord messaging. '
                    'Contact the landlord using the property page.'
                ),
                property_type=property_data['property_type'],
                location=property_data['location'],
                address=property_data['address'],
                monthly_rent=property_data['monthly_rent'],
                deposit=property_data['deposit'],
                bedrooms=1,
                bathrooms=1,
                is_vacant=True,
                is_active=True,
                images=[],
                amenities=['Water', 'Electricity']
            )
            db.session.add(property_record)
            print(f'Created listing for {landlord.full_name}: {property_record.title}')

        db.session.commit()
        print('\nNew example accounts use password123; existing account passwords are unchanged.')
        print('Open a demo listing and click Message Landlord to start a conversation.')

if __name__ == '__main__':
    seed_database()
