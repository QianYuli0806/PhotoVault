#!/usr/bin/env python3
import os
import sys
import json
import sqlite3
import urllib.parse
import mimetypes
import uuid
import base64
import time
import re
import secrets
import hashlib
import hmac
import threading
import tempfile
import contextlib
from email.parser import BytesParser
from email.policy import default as email_policy
from http.server import HTTPServer, SimpleHTTPRequestHandler

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, 'data')
UPLOADS_DIR = os.path.join(BASE_DIR, 'uploads')
DB_PATH = os.path.join(DATA_DIR, 'photovault.db')
USERS_JSON_PATH = os.path.join(DATA_DIR, 'users.json')
PHOTOS_JSON_PATH = os.path.join(DATA_DIR, 'photos.json')
MAX_REQUEST_BYTES = 160 * 1024 * 1024
APP_VERSION = '2.2.1'
SERVER_EVENTS = []
AUTH_SESSIONS = {}
IMAGE_SIGNING_KEY = secrets.token_bytes(32)
MAX_IMAGE_BYTES = 100 * 1024 * 1024
SNAPSHOT_LOCK = threading.Lock()
SNAPSHOT_DIRTY = threading.Event()


def image_url(filename):
    expires = int(time.time()) + 86400
    message = f'{filename}:{expires}'.encode()
    signature = hmac.new(IMAGE_SIGNING_KEY, message, hashlib.sha256).hexdigest()
    return f'/uploads/{urllib.parse.quote(filename)}?expires={expires}&signature={signature}'


def validate_account(username, password, tags):
    if not all(isinstance(value, str) for value in (username, password)):
        return 'Invalid account fields'
    if not username.strip() or not password:
        return 'Missing required fields'
    if len(password) < 6:
        return 'Password must contain at least six characters'
    if not isinstance(tags, list) or any(not isinstance(tag, str) for tag in tags):
        return 'Invalid tags'
    return None


def publish_due_photos():
    with sqlite3.connect(DB_PATH) as conn:
        cur = conn.cursor()
        auto_update_scheduled_photos(cur, int(time.time() * 1000))
        changed = cur.rowcount
    if changed:
        refresh_snapshots()
    return changed


def publication_worker(stop_event):
    while not stop_event.is_set():
        try:
            publish_due_photos()
            if SNAPSHOT_DIRTY.is_set():
                refresh_snapshots()
        except (sqlite3.Error, OSError) as exc:
            print(f'Publication check failed: {exc}', flush=True)
        stop_event.wait(1)

os.makedirs(DATA_DIR, exist_ok=True)
os.makedirs(UPLOADS_DIR, exist_ok=True)

def init_db(admin_password=None):
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    # Keep the legacy NOT NULL phone column for compatibility with existing databases.
    cur.execute('''CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        phone TEXT NOT NULL,
        password TEXT NOT NULL,
        tags TEXT,
        role TEXT DEFAULT 'user',
        created_at INTEGER
    )''')
    cur.execute('''CREATE TABLE IF NOT EXISTS photos (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        category TEXT,
        description TEXT,
        tags TEXT,
        camera TEXT,
        aperture TEXT,
        shutter TEXT,
        iso TEXT,
        focal TEXT,
        lens TEXT,
        date_taken TEXT,
        latitude REAL,
        longitude REAL,
        location_name TEXT,
        image_filename TEXT,
        data_url TEXT,
        status TEXT DEFAULT 'published',
        publish_at INTEGER,
        uploader TEXT NOT NULL,
        uploaded_at INTEGER
    )''')
    cur.execute('PRAGMA table_info(users)')
    user_cols = [r[1] for r in cur.fetchall()]
    if 'role' not in user_cols:
        cur.execute("ALTER TABLE users ADD COLUMN role TEXT DEFAULT 'user'")

    cur.execute('PRAGMA table_info(photos)')
    cols = [r[1] for r in cur.fetchall()]
    if 'category' not in cols:
        cur.execute('ALTER TABLE photos ADD COLUMN category TEXT')
    if 'status' not in cols:
        cur.execute("ALTER TABLE photos ADD COLUMN status TEXT DEFAULT 'published'")
    if 'publish_at' not in cols:
        cur.execute('ALTER TABLE photos ADD COLUMN publish_at INTEGER')
    if 'latitude' not in cols:
        cur.execute('ALTER TABLE photos ADD COLUMN latitude REAL')
    if 'longitude' not in cols:
        cur.execute('ALTER TABLE photos ADD COLUMN longitude REAL')
    if 'location_name' not in cols:
        cur.execute('ALTER TABLE photos ADD COLUMN location_name TEXT')
    if 'client_request_id' not in cols:
        cur.execute('ALTER TABLE photos ADD COLUMN client_request_id TEXT')
    cur.execute('CREATE UNIQUE INDEX IF NOT EXISTS photo_upload_request ON photos(uploader, client_request_id) WHERE client_request_id IS NOT NULL')

    # Create the local administrator on first launch.
    cur.execute("SELECT id FROM users WHERE role = 'admin'")
    if not cur.fetchone():
        if not admin_password or len(admin_password.strip()) < 12:
            conn.close()
            raise RuntimeError('Set PHOTOVAULT_ADMIN_PASSWORD to at least 12 characters for first launch.')
        admin_id = str(uuid.uuid4())
        cur.execute('''
            INSERT OR IGNORE INTO users (id, username, phone, password, tags, role, created_at)
            VALUES (?, 'admin', '', ?, ?, 'admin', ?)
        ''', (admin_id, admin_password, json.dumps(['风光', '人像', '建筑', '星空']), int(time.time() * 1000)))

    conn.commit()
    conn.close()
    refresh_snapshots()

def photo_location(body, exif):
    def coordinate(key, limit):
        value = body[key] if key in body else exif.get(key)
        if value is None or value == '':
            return None
        try:
            value = float(value)
        except (TypeError, ValueError):
            return None
        return value if -limit <= value <= limit else None
    name = body.get('locationName', body.get('location_name', exif.get('locationName', '')))
    return coordinate('latitude', 90), coordinate('longitude', 180), str(name or '').strip()

def auto_update_scheduled_photos(cur, now_ts):
    cur.execute("UPDATE photos SET status = 'published' WHERE status = 'scheduled' AND publish_at <= ?", (now_ts,))

def sync_to_json():
    with SNAPSHOT_LOCK:
        _write_snapshots()


def refresh_snapshots():
    try:
        sync_to_json()
        SNAPSHOT_DIRTY.clear()
    except (OSError, sqlite3.Error) as exc:
        SNAPSHOT_DIRTY.set()
        print(f'Snapshot refresh pending: {exc}', flush=True)


def _write_snapshots():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()
    now_ts = int(time.time() * 1000)
    auto_update_scheduled_photos(cur, now_ts)
    conn.commit()
    cur.execute('SELECT id, username, tags, role, created_at FROM users')
    users = []
    for r in cur.fetchall():
        d = dict(r)
        d['tags'] = json.loads(d['tags']) if d['tags'] else []
        d['role'] = d.get('role') or 'user'
        users.append(d)
    cur.execute('SELECT * FROM photos ORDER BY uploaded_at DESC')
    photos = []
    for r in cur.fetchall():
        d = dict(r)
        d['tags'] = json.loads(d['tags']) if d['tags'] else []
        d['exif'] = {
            'camera': d.pop('camera', ''),
            'aperture': d.pop('aperture', ''),
            'shutter': d.pop('shutter', ''),
            'iso': d.pop('iso', ''),
            'focal': d.pop('focal', ''),
            'lens': d.pop('lens', ''),
            'date': d.pop('date_taken', ''),
            'latitude': d.get('latitude'),
            'longitude': d.get('longitude'),
            'locationName': d.get('location_name', '')
        }
        d['latitude'] = d.get('latitude')
        d['longitude'] = d.get('longitude')
        d['locationName'] = d.get('location_name', '')
        d['publishAt'] = d.get('publish_at')
        d['uploadedAt'] = d.get('uploaded_at')
        if d.get('image_filename'):
            d['imageUrl'] = f"/uploads/{d['image_filename']}"
            d['dataUrl'] = f"/uploads/{d['image_filename']}"
        photos.append(d)
    conn.close()
    for target, data in ((USERS_JSON_PATH, users), (PHOTOS_JSON_PATH, photos)):
        temporary = None
        try:
            with tempfile.NamedTemporaryFile(mode='w', encoding='utf-8', dir=DATA_DIR, prefix='.snapshot-', delete=False) as stream:
                temporary = stream.name
                json.dump(data, stream, ensure_ascii=False, indent=2)
            os.replace(temporary, target)
        finally:
            if temporary and os.path.exists(temporary):
                os.unlink(temporary)

def image_extension(data):
    if data.startswith(b'\x89PNG\r\n\x1a\n'):
        return '.png'
    if data.startswith(b'\xff\xd8\xff'):
        return '.jpg'
    if data.startswith((b'II*\x00', b'MM\x00*')):
        return '.tiff'
    if data.startswith(b'RIFF') and data[8:12] == b'WEBP':
        return '.webp'
    if data[4:8] == b'ftyp' and data[8:12] in (b'heic', b'heix', b'hevc', b'hevx', b'mif1', b'msf1'):
        return '.heic'
    return None


def serialise_photo(row):
    data = dict(row)
    data.pop('client_request_id', None)
    data['tags'] = json.loads(data.get('tags') or '[]')
    data['exif'] = {name: data.get(column, '') for name, column in (
        ('camera', 'camera'), ('aperture', 'aperture'), ('shutter', 'shutter'), ('iso', 'iso'),
        ('focal', 'focal'), ('lens', 'lens'), ('date', 'date_taken'),
        ('latitude', 'latitude'), ('longitude', 'longitude'), ('locationName', 'location_name'))}
    data['locationName'] = data.get('location_name', '')
    data['publishAt'] = data.get('publish_at')
    data['uploadedAt'] = data.get('uploaded_at')
    data['imageUrl'] = image_url(data['image_filename']) if data.get('image_filename') else data.get('data_url', '')
    data['dataUrl'] = data['imageUrl']
    return data


def can_manage_photo(actor, photo):
    return photo['uploader'] == actor['username'] or (
        actor.get('role') == 'admin' and photo['status'] == 'published'
    )


class RequestHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def send_head(self):
        # Serve only application assets and signed image links, never storage or source.
        parsed = urllib.parse.urlparse(self.path)
        path = urllib.parse.unquote(parsed.path)
        requested = os.path.realpath(self.translate_path(self.path))
        assets = {'/', '/index.html', '/app.js', '/style.css'}
        if path in assets and requested == os.path.realpath(os.path.join(BASE_DIR, path.lstrip('/'))):
            return super().send_head()
        if path.startswith('/uploads/') and os.path.dirname(requested) == os.path.realpath(UPLOADS_DIR) and os.path.isfile(requested):
            query = urllib.parse.parse_qs(parsed.query)
            try:
                expires = int(query.get('expires', ['0'])[0])
            except ValueError:
                expires = 0
            message = f'{os.path.basename(requested)}:{expires}'.encode()
            expected = hmac.new(IMAGE_SIGNING_KEY, message, hashlib.sha256).hexdigest()
            signature = query.get('signature', [''])[0]
            if expires < int(time.time()) or not hmac.compare_digest(signature, expected):
                self.send_error(403, 'Image link is missing or expired')
                return None
            with contextlib.closing(sqlite3.connect(DB_PATH)) as conn:
                photo = conn.execute('SELECT uploader, status FROM photos WHERE image_filename = ?',
                                     (os.path.basename(requested),)).fetchone()
            if not photo:
                self.send_error(404, 'File not found')
                return None
            if photo[1] != 'published':
                actor = self._current_user()
                if not actor or actor['username'] != photo[0]:
                    self.send_error(403, 'Image access restricted to the uploader')
                    return None
            self._cors_for_image = True
            return super().send_head()
        else:
            self.send_error(404, 'File not found')
            return None

    def _send_json(self, status_code, data):
        body = json.dumps(data, ensure_ascii=False).encode('utf-8')
        self.send_response(status_code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        self.end_headers()
        self.wfile.write(body)

    def end_headers(self):
        if getattr(self, '_cors_for_image', False):
            self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate')
        super().end_headers()

    def log_message(self, format_string, *args):
        message = format_string % args
        message = re.sub(r'([?&]signature=)[^&\s\"]+', r'\1[redacted]', message)
        SERVER_EVENTS.append({
            'time': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()),
            'message': message
        })
        if len(SERVER_EVENTS) > 300:
            del SERVER_EVENTS[:-300]
        super().log_message('%s', message)

    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        self.end_headers()

    def _current_user(self):
        auth = self.headers.get('Authorization', '')
        if not auth.startswith('Bearer '):
            return None
        user_id = AUTH_SESSIONS.get(auth[7:].strip())
        if not user_id:
            return None
        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        cur = conn.cursor()
        cur.execute('SELECT id, username, tags, created_at, role FROM users WHERE id = ?', (user_id,))
        row = cur.fetchone()
        conn.close()
        if not row:
            return None
        user = dict(row)
        user['tags'] = json.loads(user['tags']) if user['tags'] else []
        return user

    def _require_user(self, admin=False):
        user = self._current_user()
        if not user:
            self._send_json(401, {'error': 'Authentication required'})
            return None
        if admin and user.get('role') != 'admin':
            self._send_json(403, {'error': 'Administrator access required'})
            return None
        return user

    def _read_request_body(self):
        transfer_encoding = self.headers.get('Transfer-Encoding', '').lower()
        if 'chunked' in transfer_encoding:
            body = bytearray()
            while True:
                line = self.rfile.readline().strip()
                if not line:
                    continue
                try:
                    chunk_size = int(line.split(b';', 1)[0], 16)
                except ValueError:
                    raise ValueError('Invalid chunked request')
                if chunk_size == 0:
                    while self.rfile.readline().strip():
                        pass
                    break
                if len(body) + chunk_size > MAX_REQUEST_BYTES:
                    raise OverflowError('Request body too large')
                chunk = self.rfile.read(chunk_size)
                if len(chunk) != chunk_size:
                    raise ValueError('Incomplete request body')
                body.extend(chunk)
                self.rfile.read(2)
            return bytes(body)

        try:
            length = int(self.headers.get('Content-Length', 0))
        except ValueError:
            raise ValueError('Invalid content length')
        if length > MAX_REQUEST_BYTES:
            raise OverflowError('Request body too large')
        return self.rfile.read(length)

    def _parse_multipart_body(self, body):
        content_type = self.headers.get('Content-Type', '')
        headers = (
            f'Content-Type: {content_type}\r\n'
            'MIME-Version: 1.0\r\n\r\n'
        ).encode('utf-8')
        message = BytesParser(policy=email_policy).parsebytes(headers + body)
        fields = {}
        file_bytes = None
        file_name = None
        file_type = None
        for part in message.iter_parts():
            name = part.get_param('name', header='content-disposition')
            if not name:
                continue
            payload = part.get_payload(decode=True) or b''
            filename = part.get_filename()
            if filename:
                file_bytes = payload
                file_name = os.path.basename(filename)
                file_type = part.get_content_type()
            else:
                fields[name] = payload.decode('utf-8')
        metadata = json.loads(fields.get('metadata', '{}'))
        return metadata, file_bytes, file_name, file_type

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        if path == '/api/diagnostics':
            if not self._require_user(admin=True):
                return
            log_path = os.path.join(DATA_DIR, 'server.log')
            server_log = ''
            try:
                with open(log_path, 'r', encoding='utf-8', errors='replace') as log_file:
                    server_log = log_file.read()[-120000:]
            except OSError:
                pass
            server_log = re.sub(r'\b(?:\d{1,3}\.){3}\d{1,3}\b', '[ip-redacted]', server_log)
            recent_events = [
                {**event, 'message': re.sub(r'\b(?:\d{1,3}\.){3}\d{1,3}\b', '[ip-redacted]', event['message'])}
                for event in SERVER_EVENTS[-100:]
            ]
            self._send_json(200, {
                'server_time': int(time.time() * 1000),
                'server_pid': os.getpid(),
                'server_log': server_log,
                'recent_events': recent_events
            })
            return
        if path == '/api/status':
            self._send_json(200, {
                'status': 'ok',
                'version': APP_VERSION,
                'storage_dir': BASE_DIR,
                'data_dir': DATA_DIR,
                'db_file': DB_PATH,
                'users_json': USERS_JSON_PATH,
                'photos_json': PHOTOS_JSON_PATH,
                'uploads_dir': UPLOADS_DIR,
                'server_time': int(time.time() * 1000)
            })
            return
        if path == '/api/username-available':
            username = urllib.parse.parse_qs(parsed.query).get('username', [''])[0].strip()
            conn = sqlite3.connect(DB_PATH)
            cur = conn.cursor()
            cur.execute('SELECT 1 FROM users WHERE LOWER(username) = LOWER(?)', (username,))
            available = bool(username) and cur.fetchone() is None
            conn.close()
            self._send_json(200, {'available': available})
            return
        if path == '/api/me':
            user = self._require_user()
            if user:
                self._send_json(200, {'user': user})
            return
        if path == '/api/users':
            if not self._require_user(admin=True):
                return
            conn = sqlite3.connect(DB_PATH)
            conn.row_factory = sqlite3.Row
            cur = conn.cursor()
            cur.execute('SELECT id, username, tags, created_at, role FROM users')
            users = []
            for r in cur.fetchall():
                user = dict(r)
                user['tags'] = json.loads(user['tags']) if user['tags'] else []
                users.append(user)
            conn.close()
            self._send_json(200, {'users': users})
            return
        if path == '/api/photos':
            actor = self._require_user()
            if not actor:
                return
            conn = sqlite3.connect(DB_PATH)
            conn.row_factory = sqlite3.Row
            cur = conn.cursor()
            now_ts = int(time.time() * 1000)
            auto_update_scheduled_photos(cur, now_ts)
            conn.commit()
            cur.execute("SELECT * FROM photos WHERE status = 'published' OR uploader = ? ORDER BY uploaded_at DESC", (actor['username'],))
            photos = []
            for r in cur.fetchall():
                d = dict(r)
                d['tags'] = json.loads(d['tags']) if d['tags'] else []
                d['exif'] = {
                    'camera': d.pop('camera', ''),
                    'aperture': d.pop('aperture', ''),
                    'shutter': d.pop('shutter', ''),
                    'iso': d.pop('iso', ''),
                    'focal': d.pop('focal', ''),
                    'lens': d.pop('lens', ''),
                    'date': d.pop('date_taken', ''),
                    'latitude': d.get('latitude'),
                    'longitude': d.get('longitude'),
                    'locationName': d.get('location_name', '')
                }
                d['locationName'] = d.get('location_name', '')
                d['publishAt'] = d.get('publish_at')
                d['uploadedAt'] = d.get('uploaded_at')
                if d.get('image_filename'):
                    d['imageUrl'] = image_url(d['image_filename'])
                    d['dataUrl'] = d['imageUrl']
                photos.append(d)
            conn.close()
            self._send_json(200, {'photos': photos, 'server_time': now_ts})
            return
        return super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        try:
            post_data = self._read_request_body()
        except OverflowError:
            self._send_json(413, {'error': 'Upload request is too large. Maximum request size is 160 MB.'})
            return
        except ValueError as exc:
            self._send_json(400, {'error': str(exc)})
            return
        uploaded_file_bytes = None
        uploaded_file_name = None
        uploaded_file_type = None
        content_type = self.headers.get('Content-Type', '').lower()
        if path == '/api/photos' and content_type.startswith('multipart/form-data'):
            try:
                body, uploaded_file_bytes, uploaded_file_name, uploaded_file_type = self._parse_multipart_body(post_data)
            except Exception:
                self._send_json(400, {'error': 'Invalid multipart upload body.'})
                return
        else:
            try:
                body = json.loads(post_data.decode('utf-8'))
            except Exception:
                body = {}
        if not isinstance(body, dict):
            self._send_json(400, {'error': 'Invalid request body.'})
            return

        if path == '/api/register':
            username = body.get('username', '')
            password = body.get('password', '')
            tags = body.get('tags', [])
            error = validate_account(username, password, tags)
            if error:
                self._send_json(400, {'error': error})
                return
            username = username.strip()
            conn = sqlite3.connect(DB_PATH)
            cur = conn.cursor()
            cur.execute('SELECT id FROM users WHERE LOWER(username) = LOWER(?)', (username,))
            if cur.fetchone():
                conn.close()
                self._send_json(400, {'error': 'Username already exists'})
                return
            user_id = str(uuid.uuid4())
            created_at = int(time.time() * 1000)
            cur.execute('SELECT COUNT(*) FROM users')
            new_role = 'admin' if cur.fetchone()[0] == 0 else 'user'
            cur.execute(
                "INSERT INTO users (id, username, phone, password, tags, created_at, role) VALUES (?, ?, '', ?, ?, ?, ?)",
                (user_id, username, password, json.dumps(tags), created_at, new_role)
            )
            conn.commit()
            conn.close()
            refresh_snapshots()
            token = secrets.token_urlsafe(32)
            AUTH_SESSIONS[token] = user_id
            self._send_json(200, {'success': True, 'token': token, 'user': {'id': user_id, 'username': username, 'tags': tags, 'role': new_role}})
            return

        if path == '/api/login':
            username = body.get('username', '').strip()
            password = body.get('password', '')
            conn = sqlite3.connect(DB_PATH)
            conn.row_factory = sqlite3.Row
            cur = conn.cursor()
            cur.execute('SELECT id, username, tags, password, role FROM users WHERE username = ?', (username,))
            row = cur.fetchone()
            conn.close()
            if not row or row['password'] != password:
                self._send_json(401, {'error': 'Invalid username or password'})
                return
            user = dict(row)
            del user['password']
            user['tags'] = json.loads(user['tags']) if user['tags'] else []
            token = secrets.token_urlsafe(32)
            AUTH_SESSIONS[token] = user['id']
            self._send_json(200, {'success': True, 'token': token, 'user': user})
            return

        if path == '/api/photos':
            actor = self._require_user()
            if not actor:
                return
            request_id = body.get('clientRequestId')
            if request_id is not None and (not isinstance(request_id, str) or not 1 <= len(request_id) <= 128):
                self._send_json(400, {'error': 'Invalid upload request identifier'})
                return
            if request_id:
                with sqlite3.connect(DB_PATH) as conn:
                    conn.row_factory = sqlite3.Row
                    existing = conn.execute('SELECT * FROM photos WHERE uploader = ? AND client_request_id = ?', (actor['username'], request_id)).fetchone()
                if existing:
                    self._send_json(200, {'success': True, 'photo': serialise_photo(existing), 'replayed': True})
                    return
            if not all(isinstance(body.get(key, ''), str) for key in ('title', 'category', 'description')):
                self._send_json(400, {'error': 'Invalid photo fields'})
                return
            title = body.get('title', '').strip()
            category = body.get('category', 'General').strip()
            description = body.get('description', '').strip()
            tags = body.get('tags', [])
            exif = body.get('exif', {})
            if not isinstance(exif, dict) or not isinstance(tags, list) or any(not isinstance(tag, str) for tag in tags):
                self._send_json(400, {'error': 'Invalid photo metadata'})
                return
            uploader = actor['username']
            data_url = body.get('dataUrl', '')
            filename = body.get('filename', 'photo.jpg')
            status = body.get('status', 'published')
            publish_at = body.get('publishAt', None)
            if status not in ('published', 'scheduled'):
                self._send_json(400, {'error': 'Invalid publication status'})
                return
            if status == 'scheduled':
                if isinstance(publish_at, bool) or not isinstance(publish_at, (int, float)) or not time.time() * 1000 < publish_at < 8640000000000000:
                    self._send_json(400, {'error': 'Publication time must be in the future'})
                    return
                publish_at = int(publish_at)
            latitude, longitude, location_name = photo_location(body, exif)
            if not title:
                self._send_json(400, {'error': 'Title is required'})
                return
            image_bytes = uploaded_file_bytes
            if image_bytes is None:
                try:
                    header, encoded = data_url.split(',', 1)
                    image_bytes = base64.b64decode(encoded, validate=True)
                except (ValueError, AttributeError, TypeError):
                    self._send_json(400, {'error': 'Image data could not be decoded. Please retry with a smaller file.'})
                    return
            if len(image_bytes) > MAX_IMAGE_BYTES:
                self._send_json(413, {'error': 'Image exceeds 100 MiB'})
                return
            extension = image_extension(image_bytes)
            if not extension:
                self._send_json(400, {'error': 'Unsupported or invalid image file'})
                return
            photo_id = f'pv_{uuid.uuid4().hex[:12]}'
            saved_filename = photo_id + extension
            filepath = os.path.join(UPLOADS_DIR, saved_filename)
            now_ts = int(time.time() * 1000)
            if status != 'scheduled':
                status = 'published'
                publish_at = now_ts
            try:
                with open(filepath, 'wb') as stream:
                    stream.write(image_bytes)
                with contextlib.closing(sqlite3.connect(DB_PATH)) as conn:
                    with conn:
                        conn.execute("""
                            INSERT INTO photos (
                                id, title, category, description, tags, camera, aperture, shutter, iso, focal, lens, date_taken,
                                latitude, longitude, location_name, image_filename, data_url, status, publish_at, uploader, uploaded_at, client_request_id
                            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """, (
                            photo_id, title, category, description, json.dumps(tags),
                            exif.get('camera', ''), exif.get('aperture', ''), exif.get('shutter', ''),
                            str(exif.get('iso', '')), exif.get('focal', ''), exif.get('lens', ''),
                            exif.get('date', ''), latitude, longitude, location_name,
                            saved_filename, '', status, publish_at, uploader, now_ts, request_id
                        ))
            except (OSError, sqlite3.Error) as exc:
                if os.path.exists(filepath):
                    try:
                        os.unlink(filepath)
                    except OSError:
                        pass
                print(f'Photo save failed: {exc}', flush=True)
                self._send_json(503, {'error': 'Photo could not be saved. Please retry.'})
                return
            refresh_snapshots()
            photo_data = {
                'id': photo_id, 'title': title, 'category': category, 'description': description,
                'tags': tags, 'exif': {
                    **exif,
                    'latitude': latitude,
                    'longitude': longitude,
                    'locationName': location_name
                },
                'latitude': latitude,
                'longitude': longitude,
                'locationName': location_name,
                'image_filename': saved_filename,
                'imageUrl': image_url(saved_filename) if saved_filename else data_url,
                'dataUrl': image_url(saved_filename) if saved_filename else data_url,
                'status': status, 'publishAt': publish_at, 'uploader': uploader, 'uploadedAt': now_ts
            }
            self._send_json(200, {'success': True, 'photo': photo_data})
            return
        self._send_json(404, {'error': 'Not found'})

    def do_PUT(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        if path.startswith('/api/users/'):
            actor = self._require_user()
            if not actor:
                return
            user_id = path.split('/api/users/', 1)[1]
            if actor['id'] != user_id and actor.get('role') != 'admin':
                self._send_json(403, {'error': 'You can only update your own profile'})
                return
            try:
                body = json.loads(self._read_request_body().decode('utf-8'))
            except OverflowError:
                self._send_json(413, {'error': 'Request body is too large.'})
                return
            except Exception:
                self._send_json(400, {'error': 'Invalid request body.'})
                return
            tags = body.get('tags', [])
            if not isinstance(tags, list):
                self._send_json(400, {'error': 'Invalid tags'})
                return
            conn = sqlite3.connect(DB_PATH)
            conn.row_factory = sqlite3.Row
            cur = conn.cursor()
            cur.execute('UPDATE users SET tags = ? WHERE id = ?', (json.dumps(tags), user_id))
            if cur.rowcount == 0:
                conn.close()
                self._send_json(404, {'error': 'User not found'})
                return
            conn.commit()
            cur.execute('SELECT id, username, tags, created_at, role FROM users WHERE id = ?', (user_id,))
            user = dict(cur.fetchone())
            user['tags'] = json.loads(user['tags']) if user['tags'] else []
            conn.close()
            refresh_snapshots()
            self._send_json(200, {'success': True, 'user': user})
            return
        if path.startswith('/api/photos/'):
            actor = self._require_user()
            if not actor:
                return
            photo_id = path.split('/api/photos/')[1]
            try:
                body = json.loads(self._read_request_body().decode('utf-8'))
            except OverflowError:
                self._send_json(413, {'error': 'Request body is too large.'})
                return
            except Exception:
                self._send_json(400, {'error': 'Invalid request body.'})
                return
            conn = sqlite3.connect(DB_PATH)
            conn.row_factory = sqlite3.Row
            cur = conn.cursor()
            cur.execute('SELECT uploader, status FROM photos WHERE id = ?', (photo_id,))
            owner_row = cur.fetchone()
            if not owner_row:
                conn.close()
                self._send_json(404, {'error': 'Not found'})
                return
            if not can_manage_photo(actor, owner_row):
                conn.close()
                self._send_json(403, {'error': 'You can only manage your own photos'})
                return
            if body.get('action') == 'publish_now':
                if owner_row['uploader'] != actor['username'] or owner_row['status'] != 'scheduled':
                    conn.close()
                    self._send_json(403, {'error': 'Only the uploader can release a scheduled photo'})
                    return
                cur.execute("UPDATE photos SET status = 'published', publish_at = ? WHERE id = ?", (int(time.time() * 1000), photo_id))
            else:
                title = body.get('title', '').strip()
                category = body.get('category', 'General').strip()
                description = body.get('description', '').strip()
                tags = body.get('tags', [])
                exif = body.get('exif', {})
                latitude, longitude, location_name = photo_location(body, exif)
                cur.execute('''
                    UPDATE photos SET title = ?, category = ?, description = ?, tags = ?, camera = ?, aperture = ?, shutter = ?, iso = ?, focal = ?, lens = ?, date_taken = ?, latitude = ?, longitude = ?, location_name = ? WHERE id = ?
                ''', (title, category, description, json.dumps(tags), exif.get('camera', ''), exif.get('aperture', ''), exif.get('shutter', ''), str(exif.get('iso', '')), exif.get('focal', ''), exif.get('lens', ''), exif.get('date', ''), latitude, longitude, location_name, photo_id))
            conn.commit()
            conn.close()
            refresh_snapshots()
            self._send_json(200, {'success': True})
            return
        self._send_json(404, {'error': 'Not found'})

    def do_DELETE(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        if path.startswith('/api/photos/'):
            actor = self._require_user()
            if not actor:
                return
            photo_id = path.split('/api/photos/')[1]
            conn = sqlite3.connect(DB_PATH)
            conn.row_factory = sqlite3.Row
            cur = conn.cursor()
            cur.execute('SELECT image_filename, uploader, status FROM photos WHERE id = ?', (photo_id,))
            row = cur.fetchone()
            if not row:
                conn.close()
                self._send_json(404, {'error': 'Not found'})
                return
            if not can_manage_photo(actor, row):
                conn.close()
                self._send_json(403, {'error': 'You can only manage your own photos'})
                return
            if row and row['image_filename']:
                img_path = os.path.join(UPLOADS_DIR, row['image_filename'])
                if os.path.exists(img_path):
                    try: os.remove(img_path)
                    except Exception: pass
            cur.execute('DELETE FROM photos WHERE id = ?', (photo_id,))
            conn.commit()
            conn.close()
            refresh_snapshots()
            self._send_json(200, {'success': True})
            return
        self._send_json(404, {'error': 'Not found'})

def main():
    try:
        init_db(os.environ.get('PHOTOVAULT_ADMIN_PASSWORD'))
    except RuntimeError as error:
        raise SystemExit(str(error)) from None
    port = 8000
    server_address = ('127.0.0.1', port)
    httpd = HTTPServer(server_address, RequestHandler)
    stop_event = threading.Event()
    worker = threading.Thread(target=publication_worker, args=(stop_event,), daemon=True)
    worker.start()
    print('=' * 60)
    print(f'  PhotoVault Server Running on http://localhost:{port}')
    print(f'  Storage Directory: {BASE_DIR}')
    print(f'  Database Path:     {DB_PATH}')
    print(f'  Data JSON Folder:  {DATA_DIR}/ (users.json & photos.json)')
    print(f'  Image Uploads:     {UPLOADS_DIR}/')
    print('=' * 60)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print('\nServer shutting down.')
    finally:
        stop_event.set()
        worker.join(timeout=3)
        httpd.server_close()

if __name__ == '__main__':
    main()
