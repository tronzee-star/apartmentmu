from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from sqlalchemy import or_
from extensions import db, get_current_user_id
from models import Message, User, Property

message_bp = Blueprint('messages', __name__)


def _are_message_participants(sender, receiver):
    return (
        sender.id != receiver.id
        and {sender.user_type, receiver.user_type} == {'tenant', 'landlord'}
    )


@message_bp.route('', methods=['POST'])
@jwt_required()
def create_message():
    current_user = User.query.get_or_404(get_current_user_id())
    data = request.get_json(silent=True) or {}

    if 'receiver_id' not in data or 'content' not in data:
        return jsonify({'error': 'receiver_id and content are required'}), 400

    try:
        receiver_id = int(data['receiver_id'])
    except (TypeError, ValueError):
        return jsonify({'error': 'receiver_id must be an integer'}), 400

    content = data['content'].strip() if isinstance(data['content'], str) else ''
    if not content:
        return jsonify({'error': 'Message content cannot be empty'}), 400
    if len(content) > 2000:
        return jsonify({'error': 'Messages cannot exceed 2000 characters'}), 400

    receiver = User.query.get_or_404(receiver_id)
    if not _are_message_participants(current_user, receiver):
        return jsonify({'error': 'Messages can only be sent between a tenant and a landlord'}), 403

    property_id = data.get('property_id')
    if property_id not in (None, ''):
        try:
            property_id = int(property_id)
        except (TypeError, ValueError):
            return jsonify({'error': 'property_id must be an integer'}), 400

        property_record = Property.query.get_or_404(property_id)
        landlord_id = (
            current_user.id if current_user.user_type == 'landlord' else receiver.id
        )
        if property_record.landlord_id != landlord_id:
            return jsonify({'error': 'The property must belong to the landlord in this conversation'}), 403
    else:
        property_id = None

    message = Message(
        sender_id=current_user.id,
        receiver_id=receiver.id,
        property_id=property_id,
        content=content
    )

    db.session.add(message)
    db.session.commit()

    return jsonify({
        'message': 'Message sent successfully',
        'message_data': message.to_dict()
    }), 201


@message_bp.route('/conversations', methods=['GET'])
@jwt_required()
def get_conversations():
    user_id = get_current_user_id()
    messages = Message.query.filter(
        or_(Message.sender_id == user_id, Message.receiver_id == user_id)
    ).order_by(Message.created_at.desc(), Message.id.desc()).all()

    conversation_threads = {}
    for message in messages:
        partner_id = (
            message.receiver_id if message.sender_id == user_id else message.sender_id
        )
        thread_key = (partner_id, message.property_id)
        if thread_key not in conversation_threads:
            conversation_threads[thread_key] = {
                'user_id': partner_id,
                'property_id': message.property_id,
                'last_message': message.content,
                'last_message_time': message.created_at,
                'unread_count': 0
            }
        if message.receiver_id == user_id and not message.is_read:
            conversation_threads[thread_key]['unread_count'] += 1

    conversations = []
    for conversation in conversation_threads.values():
        partner = User.query.get(conversation['user_id'])
        if partner:
            conversations.append({
                'user': partner.to_dict(),
                'property_id': conversation['property_id'],
                'last_message': conversation['last_message'],
                'last_message_time': conversation['last_message_time'].isoformat(),
                'unread_count': conversation['unread_count']
            })

    conversations.sort(key=lambda item: item['last_message_time'], reverse=True)
    return jsonify({'conversations': conversations}), 200


@message_bp.route('/<int:user_id>', methods=['GET'])
@jwt_required()
def get_messages_with_user(user_id):
    current_user = User.query.get_or_404(get_current_user_id())
    partner = User.query.get_or_404(user_id)
    if not _are_message_participants(current_user, partner):
        return jsonify({'error': 'Messages can only be viewed between a tenant and a landlord'}), 403

    query = Message.query.filter(
        or_(
            (Message.sender_id == current_user.id) & (Message.receiver_id == partner.id),
            (Message.sender_id == partner.id) & (Message.receiver_id == current_user.id)
        )
    )

    property_filter = request.args.get('property_id')
    if property_filter == 'none':
        query = query.filter(Message.property_id.is_(None))
    elif property_filter is not None:
        try:
            property_id = int(property_filter)
        except ValueError:
            return jsonify({'error': 'property_id must be an integer or "none"'}), 400

        property_record = Property.query.get_or_404(property_id)
        landlord_id = (
            current_user.id if current_user.user_type == 'landlord' else partner.id
        )
        if property_record.landlord_id != landlord_id:
            return jsonify({'error': 'You cannot view messages for this property'}), 403
        query = query.filter_by(property_id=property_id)

    messages = query.order_by(Message.created_at.asc(), Message.id.asc()).all()
    unread_messages = [
        message for message in messages
        if message.receiver_id == current_user.id and not message.is_read
    ]
    for message in unread_messages:
        message.is_read = True
    if unread_messages:
        db.session.commit()

    return jsonify({
        'messages': [message.to_dict() for message in messages],
        'count': len(messages)
    }), 200


@message_bp.route('/<int:message_id>/read', methods=['PUT'])
@jwt_required()
def mark_message_as_read(message_id):
    user_id = get_current_user_id()
    message = Message.query.get_or_404(message_id)

    if message.receiver_id != user_id:
        return jsonify({'error': 'You can only mark messages sent to you as read'}), 403

    message.is_read = True
    db.session.commit()

    return jsonify({'message': 'Message marked as read'}), 200


@message_bp.route('/unread-count', methods=['GET'])
@jwt_required()
def get_unread_count():
    user_id = get_current_user_id()
    unread_count = Message.query.filter_by(receiver_id=user_id, is_read=False).count()
    return jsonify({'unread_count': unread_count}), 200
