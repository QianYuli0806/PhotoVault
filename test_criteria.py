"""Criterion A acceptance checks. Every database and image lives in a temporary directory."""
import base64
import importlib.util
import json
from pathlib import Path
import secrets
import shutil
import sqlite3
import tempfile
import threading
import time
import unittest
import urllib.error
import urllib.parse
import urllib.request

WEB = Path(__file__).resolve().parents[1]
PNG = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j6xkAAAAASUVORK5CYII=')

class Acceptance(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory()
        cls.root = Path(cls.temp.name)
        for name in ('server.py', 'index.html', 'app.js', 'style.css'):
            shutil.copy2(WEB / name, cls.root / name)
        spec = importlib.util.spec_from_file_location('criteria_server', cls.root / 'server.py')
        cls.module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(cls.module)
        admin_password = secrets.token_urlsafe(24)
        cls.module.init_db(admin_password)
        cls.httpd = cls.module.HTTPServer(('127.0.0.1', 0), cls.module.RequestHandler)
        cls.base = 'http://127.0.0.1:' + str(cls.httpd.server_port)
        cls.thread = threading.Thread(target=cls.httpd.serve_forever, daemon=True)
        cls.thread.start()
        cls.stop = threading.Event()
        cls.worker = threading.Thread(target=cls.module.publication_worker, args=(cls.stop,), daemon=True)
        cls.worker.start()
        cls.admin = cls.request('POST', '/api/login', {'username':'admin','password':admin_password})[1]['token']
        cls.a = cls.register('criteria_A')
        cls.b = cls.register('criteria_B')

    @classmethod
    def tearDownClass(cls):
        cls.stop.set(); cls.worker.join(3)
        cls.httpd.shutdown(); cls.httpd.server_close(); cls.thread.join(3)
        cls.temp.cleanup()

    @classmethod
    def request(cls, method, path, data=None, token=None):
        headers = {}
        if token: headers['Authorization'] = 'Bearer ' + token
        payload = None
        if data is not None:
            payload = json.dumps(data).encode(); headers['Content-Type'] = 'application/json'
        request = urllib.request.Request(cls.base + path, data=payload, headers=headers, method=method)
        try:
            response = urllib.request.urlopen(request, timeout=10)
        except urllib.error.HTTPError as error:
            response = error
        with response:
            raw = response.read()
            try: body = json.loads(raw)
            except (ValueError, UnicodeDecodeError): body = raw
            return response.status, body

    @classmethod
    def register(cls, name):
        status, body = cls.request('POST','/api/register', {'username':name,'password':'abcdef','tags':['Landscape']})
        assert status == 200, (status,body)
        assert 'phone' not in body['user'], body
        return body['token']

    def photo(self, token=None, **fields):
        payload = {'title':'Blue hour','category':'Landscape','tags':[], 'exif':{},
                   'filename':'test.png','dataUrl':'data:image/png;base64,'+base64.b64encode(PNG).decode()}
        payload.update(fields)
        status, body = self.request('POST','/api/photos',payload,token or self.a)
        self.assertEqual(status,200,body)
        return body['photo']

    def test_sc1_registration_boundary_and_duplicate(self):
        for data in [
            {'username':'short','password':'abcde','tags':[]},
            {'username':'','password':'abcdef','tags':[]},
            {'username':'blank','password':'','tags':[]},
            {'username':'badtag','password':'abcdef','tags':'Landscape'},
            {'username':[],'password':'abcdef','tags':[]},
            {'username':'CRITERIA_a','password':'abcdef','tags':[]},
        ]:
            self.assertEqual(self.request('POST','/api/register',data)[0],400)
        self.assertEqual(self.request('POST','/api/register',[])[0],400)
        self.assertEqual(self.request('POST','/api/login',{'username':'criteria_A','password':'abcdef'})[0],200)

    def test_profile_saves_preferences_for_legacy_account(self):
        with sqlite3.connect(self.module.DB_PATH) as connection:
            connection.execute("UPDATE users SET phone = '13800000001' WHERE username = 'criteria_B'")
        status, login = self.request('POST', '/api/login', {'username': 'criteria_B', 'password': 'abcdef'})
        self.assertEqual(status, 200)
        self.assertNotIn('phone', login['user'])
        user_id = login['user']['id']
        status, updated = self.request('PUT', f'/api/users/{user_id}', {'tags': ['Portrait']}, login['token'])
        self.assertEqual(status, 200)
        self.assertNotIn('phone', updated['user'])
        status, profile = self.request('GET', '/api/me', token=login['token'])
        self.assertEqual(status, 200)
        self.assertEqual(profile['user']['tags'], ['Portrait'])
        self.assertNotIn('phone', profile['user'])
        with sqlite3.connect(self.module.DB_PATH) as connection:
            phone = connection.execute('SELECT phone FROM users WHERE id = ?', (user_id,)).fetchone()[0]
        self.assertEqual(phone, '13800000001')

    def test_sc2_roles_and_authentication(self):
        self.assertEqual(self.request('GET','/api/photos')[0],401)
        self.assertEqual(self.request('GET','/api/photos',token='invalid')[0],401)
        self.assertEqual(self.request('POST','/api/login',{'username':'criteria_A','password':'bad'})[0],401)
        for endpoint in ('/api/users','/api/diagnostics'):
            self.assertEqual(self.request('GET',endpoint,token=self.a)[0],403)
            self.assertEqual(self.request('GET',endpoint,token=self.admin)[0],200)

    def test_sc2_static_storage_and_source_protection(self):
        for endpoint in ('/data/photos.json','/data/users.json','/data/photovault.db','/data/','/server.py','/keys.txt','/uploads/','/tests/test_criteria.py','/%64ata/photos.json'):
            for method in ('GET','HEAD'):
                self.assertEqual(self.request(method,endpoint)[0],404,(method,endpoint))
        for endpoint in ('/','/index.html','/app.js','/style.css'):
            self.assertEqual(self.request('GET',endpoint)[0],200,endpoint)

    def test_sc3_sc4_ownership_edit_delete_persistence(self):
        photo = self.photo(); identifier = photo['id']; path='/api/photos/'+identifier
        changed={'title':'Edited','category':'Landscape','tags':[], 'exif':{'camera':'Alpha','focal':'50mm','date':'2026-12-11','iso':'400'}}
        self.assertEqual(self.request('PUT',path,changed,self.b)[0],403)
        self.assertEqual(self.request('DELETE',path,token=self.b)[0],403)
        self.assertEqual(self.request('PUT',path,changed,self.a)[0],200)
        records=self.request('GET','/api/photos',token=self.a)[1]['photos']
        stored=next(p for p in records if p['id']==identifier)
        self.assertEqual(stored['title'],'Edited');self.assertEqual(stored['exif']['focal'],'50mm')
        self.assertEqual(stored['exif']['date'],'2026-12-11')
        self.assertEqual(self.request('PUT',path,changed,self.admin)[0],200)
        filename=photo['image_filename']
        self.assertEqual(self.request('DELETE',path,token=self.admin)[0],200)
        self.assertFalse((self.root/'uploads'/filename).exists())
        self.assertEqual(self.request('DELETE',path,token=self.a)[0],404)

    def test_sc5_sc6_metadata_and_image_round_trip(self):
        exif={'camera':'Alpha','aperture':'f/2.8','shutter':'1/100s','iso':'400','focal':'50mm','date':'2026-12-11','latitude':31.2304,'longitude':121.4737}
        photo=self.photo(exif=exif,latitude=31.2304,longitude=121.4737)
        with sqlite3.connect(self.module.DB_PATH) as connection:
            row=connection.execute('SELECT camera,focal,date_taken,latitude,longitude FROM photos WHERE id=?',(photo['id'],)).fetchone()
        self.assertEqual(row,('Alpha','50mm','2026-12-11',31.2304,121.4737))
        self.assertEqual(self.request('GET',photo['imageUrl'])[1],PNG)
        self.assertEqual(self.request('GET','/uploads/'+photo['image_filename'])[0],403)
        self.assertEqual(self.request('GET',photo['imageUrl']+'x')[0],403)
        empty=self.photo(exif={})
        self.assertEqual(empty['exif'].get('camera',''),'')

    def test_sc3_sc4_scheduled_records_and_images_are_owner_only(self):
        target = int(time.time() * 1000) + 60000
        photo = self.photo(status='scheduled', publishAt=target, exif={'camera': 'Private sample'})
        photo_id = photo['id']
        path = f'/api/photos/{photo_id}'
        for actor in (self.b, self.admin):
            with self.subTest(actor_is_admin=actor == self.admin):
                status, body = self.request('GET', '/api/photos', token=actor)
                self.assertEqual(status, 200)
                self.assertNotIn(photo_id, [record['id'] for record in body['photos']])
                self.assertEqual(self.request('GET', photo['imageUrl'], token=actor)[0], 403)
                self.assertEqual(self.request('HEAD', photo['imageUrl'], token=actor)[0], 403)
                self.assertEqual(self.request('PUT', path, {'title': 'Denied'}, actor)[0], 403)
                self.assertEqual(self.request('PUT', path, {'action': 'publish_now'}, actor)[0], 403)
                self.assertEqual(self.request('DELETE', path, token=actor)[0], 403)
        self.assertEqual(self.request('GET', photo['imageUrl'])[0], 403)
        self.assertEqual(self.request('GET', photo['imageUrl'], token=self.a), (200, PNG))
        self.assertEqual(self.request('HEAD', photo['imageUrl'], token=self.a)[0], 200)
        _, body = self.request('GET', '/api/photos', token=self.a)
        record = next(item for item in body['photos'] if item['id'] == photo_id)
        self.assertEqual(record['exif']['camera'], 'Private sample')
        self.assertEqual(record['status'], 'scheduled')
        self.assertEqual(self.request('PUT', path, {'title': 'Owner update'}, self.a)[0], 200)
        self.assertEqual(self.request('PUT', path, {'action': 'publish_now'}, self.a)[0], 200)
        for actor in (self.b, self.admin):
            _, body = self.request('GET', '/api/photos', token=actor)
            self.assertIn(photo_id, [record['id'] for record in body['photos']])
            self.assertEqual(self.request('GET', photo['imageUrl'], token=actor), (200, PNG))
        self.assertEqual(self.request('DELETE', path, token=self.admin)[0], 200)

    def test_sc2_registered_accounts_keep_their_role_on_restart(self):
        token = self.register('PeterQian')
        self.module.init_db()
        status, body = self.request('GET', '/api/me', token=token)
        self.assertEqual(status, 200)
        self.assertEqual(body['user']['role'], 'user')

    def test_sc7_publishes_without_browser_or_photo_request(self):
        target=int(time.time()*1000)+450
        photo=self.photo(status='scheduled',publishAt=target)
        hidden=self.request('GET','/api/photos',token=self.b)[1]['photos']
        self.assertNotIn(photo['id'],[p['id'] for p in hidden])
        # Wait for the worker; inspect SQLite directly without triggering a photo API read.
        deadline=time.monotonic()+4
        state='scheduled'
        while time.monotonic()<deadline and state=='scheduled':
            time.sleep(.15)
            with sqlite3.connect(self.module.DB_PATH) as connection:
                state=connection.execute('SELECT status FROM photos WHERE id=?',(photo['id'],)).fetchone()[0]
        self.assertEqual(state,'published')
        self.assertEqual(self.request('GET', photo['imageUrl'], token=self.b), (200, PNG))
        snapshots=json.loads((self.root/'data/photos.json').read_text())
        self.assertEqual(next(p for p in snapshots if p['id']==photo['id'])['status'],'published')

    def test_sc7_rejects_invalid_target_times(self):
        for target in (None,0,int(time.time()*1000)-1000,'tomorrow',True):
            self.assertEqual(self.request('POST','/api/photos',{'title':'Invalid','status':'scheduled','publishAt':target},self.a)[0],400)

    def test_sc7_restart_processes_overdue_records_and_resets_sessions(self):
        photo = self.photo(status='scheduled', publishAt=int(time.time()*1000)+60000)
        with sqlite3.connect(self.module.DB_PATH) as connection:
            connection.execute('UPDATE photos SET publish_at=? WHERE id=?', (int(time.time()*1000)-1000, photo['id']))
        spec = importlib.util.spec_from_file_location('restarted_server', self.root/'server.py')
        restarted = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(restarted)
        restarted.init_db()
        with sqlite3.connect(restarted.DB_PATH) as connection:
            row = connection.execute('SELECT status,image_filename FROM photos WHERE id=?',(photo['id'],)).fetchone()
        self.assertEqual(row[0],'published')
        self.assertTrue((self.root/'uploads'/row[1]).exists())
        self.assertEqual(restarted.AUTH_SESSIONS,{})
        self.assertNotEqual(restarted.IMAGE_SIGNING_KEY,self.module.IMAGE_SIGNING_KEY)

    def test_sc10_coordinates_and_zero(self):
        zero=self.photo(latitude=0,longitude=0)
        self.assertEqual((zero['latitude'],zero['longitude']),(0.0,0.0))
        invalid=self.photo(latitude=91,longitude=181)
        self.assertIsNone(invalid['latitude']);self.assertIsNone(invalid['longitude'])

    def test_sc3_persistence_after_initialisation(self):
        photo=self.photo(exif={'camera':'Persistent'})
        self.module.init_db()
        records=self.request('GET','/api/photos',token=self.a)[1]['photos']
        self.assertEqual(next(p for p in records if p['id']==photo['id'])['exif']['camera'],'Persistent')

if __name__=='__main__':
    unittest.main(verbosity=2)
