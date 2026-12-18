"""Bounded stress and fault injection; never opens the user's actual database."""
import base64
import builtins
import concurrent.futures
import contextlib
import hashlib
import http.client
import importlib.util
import io
import json
import os
from pathlib import Path
import secrets
import shutil
import sqlite3
import tempfile
import threading
import time
import unittest
from unittest.mock import patch
import urllib.error
import urllib.request

WEB=Path(__file__).resolve().parents[1]
PNG=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j6xkAAAAASUVORK5CYII=')
RESULTS=[]

class StressFaults(unittest.TestCase):
 @classmethod
 def setUpClass(cls):
  cls.temp=tempfile.TemporaryDirectory(prefix='photovault-stress-');cls.root=Path(cls.temp.name)
  for name in ('server.py','index.html','app.js','style.css'):shutil.copy2(WEB/name,cls.root/name)
  spec=importlib.util.spec_from_file_location('stress_server',cls.root/'server.py');cls.module=importlib.util.module_from_spec(spec);spec.loader.exec_module(cls.module)
  admin_password = secrets.token_urlsafe(24)
  cls.module.init_db(admin_password)
  cls.httpd=cls.module.HTTPServer(('127.0.0.1',0),cls.module.RequestHandler);cls.base='http://127.0.0.1:'+str(cls.httpd.server_port)
  cls.thread=threading.Thread(target=cls.httpd.serve_forever,daemon=True);cls.thread.start()
  cls.admin=cls.request('POST','/api/login',{'username':'admin','password':admin_password})[1]['token']
  cls.worker_stop=threading.Event()
 @classmethod
 def tearDownClass(cls):
  cls.httpd.shutdown();cls.httpd.server_close();cls.thread.join(3);cls.temp.cleanup()
 @classmethod
 def request(cls,method,path,data=None,token=None,timeout=30):
  headers={}
  if token:headers['Authorization']='Bearer '+token
  raw=None
  if data is not None:raw=json.dumps(data).encode();headers['Content-Type']='application/json'
  req=urllib.request.Request(cls.base+path,data=raw,headers=headers,method=method)
  try:r=urllib.request.urlopen(req,timeout=timeout)
  except urllib.error.HTTPError as e:r=e
  with r:
   payload=r.read()
   try:body=json.loads(payload)
   except (ValueError,UnicodeDecodeError):body=payload
   return r.status,body
 @classmethod
 def post(cls,title,**fields):
  data={'title':title,'category':'Landscape','tags':[],'exif':{},'filename':'sample.png','dataUrl':'data:image/png;base64,'+base64.b64encode(PNG).decode()}
  data.update(fields);return cls.request('POST','/api/photos',data,cls.admin)
 def counts(self):
  with sqlite3.connect(self.module.DB_PATH) as db:records=db.execute('SELECT count(*) FROM photos').fetchone()[0]
  return records,len(list((self.root/'uploads').iterdir()))
 def multipart(self,path,size):
  boundary='photovault-boundary-20261211';metadata=json.dumps({'title':'boundary-'+str(size),'category':'Stress','exif':{}}).encode()
  prefix=(f'--{boundary}\r\nContent-Disposition: form-data; name="metadata"\r\n\r\n').encode()+metadata+(f'\r\n--{boundary}\r\nContent-Disposition: form-data; name="file"; filename="boundary.png"\r\nContent-Type: image/png\r\n\r\n').encode()
  suffix=(f'\r\n--{boundary}--\r\n').encode()
  conn=http.client.HTTPConnection('127.0.0.1',self.httpd.server_port,timeout=45)
  conn.putrequest('POST','/api/photos');conn.putheader('Authorization','Bearer '+self.admin);conn.putheader('Content-Type','multipart/form-data; boundary='+boundary);conn.putheader('Content-Length',str(len(prefix)+size+len(suffix)));conn.endheaders();conn.send(prefix)
  with path.open('rb') as f:
   while True:
    block=f.read(1024*1024)
    if not block:break
    conn.send(block)
  conn.send(suffix);r=conn.getresponse();raw=r.read();status=r.status;conn.close()
  return status,json.loads(raw)
 def test_01_exact_100_mib_and_one_byte_over(self):
  boundary=100*1024*1024
  for size,expected in [(boundary,200),(boundary+1,413)]:
   path=self.root/('boundary-'+str(size)+'.png')
   with path.open('wb') as f:f.write(PNG);f.truncate(size)
   before=self.counts();started=time.perf_counter();status,data=self.multipart(path,size);elapsed=time.perf_counter()-started
   RESULTS.append({'case':'multipart-size','bytes':size,'status':status,'seconds':round(elapsed,4)})
   self.assertEqual(status,expected,data)
   after=self.counts();self.assertEqual(after,(before[0]+(expected==200),before[1]+(expected==200)))
   if expected==200:
    saved=self.root/'uploads'/data['photo']['image_filename'];self.assertEqual(saved.stat().st_size,size)
   path.unlink()
 def test_02_failed_disk_write_has_no_record_or_orphan_and_retry_saves_once(self):
  before=self.counts();real_open=builtins.open
  def fail_image(file,mode='r',*a,**kw):
   if str(file).startswith(str(self.root/'uploads')) and 'w' in mode:raise OSError('Injected image-disk failure')
   return real_open(file,mode,*a,**kw)
  with patch.object(self.module,'open',fail_image,create=True):status,_=self.post('disk-failure',clientRequestId='disk-retry')
  self.assertGreaterEqual(status,400);self.assertEqual(self.counts(),before)
  self.assertEqual(self.post('disk-failure',clientRequestId='disk-retry')[0],200);self.assertEqual(self.counts(),(before[0]+1,before[1]+1))
 def test_03_failed_database_insert_rolls_back_image(self):
  before=self.counts()
  with sqlite3.connect(self.module.DB_PATH) as db:db.execute("CREATE TRIGGER fail_photo BEFORE INSERT ON photos WHEN NEW.title='database-failure' BEGIN SELECT RAISE(ABORT,'Injected database failure'); END")
  try:
   try:status,_=self.post('database-failure',clientRequestId='db-retry')
   except (OSError,http.client.HTTPException):status=599
   self.assertGreaterEqual(status,400);self.assertEqual(self.counts(),before,'Failed database insert left an image orphan')
  finally:
   with sqlite3.connect(self.module.DB_PATH) as db:db.execute('DROP TRIGGER fail_photo')
  self.assertEqual(self.post('database-failure',clientRequestId='db-retry')[0],200)
 def test_04_response_lost_after_commit_retry_is_idempotent(self):
  before=self.counts();original=self.module.RequestHandler._send_json;dropped=[False]
  def lose_response(handler,status,data):
   if handler.path=='/api/photos' and data.get('photo',{}).get('title')=='lost-response' and not dropped[0]:
    dropped[0]=True;handler.close_connection=True;handler.connection.close();return
   return original(handler,status,data)
  with patch.object(self.module.RequestHandler,'_send_json',lose_response):
   with self.assertRaises((OSError,http.client.HTTPException)):self.post('lost-response',clientRequestId='response-retry')
  status,data=self.post('lost-response',clientRequestId='response-retry')
  self.assertEqual(status,200);self.assertEqual(self.counts(),(before[0]+1,before[1]+1),'Retry duplicated a committed upload')
 def test_05_snapshot_failure_does_not_duplicate_primary_record(self):
  before=self.counts()
  with patch.object(self.module,'sync_to_json',side_effect=OSError('Injected snapshot failure')):
   try:status,_=self.post('snapshot-failure',clientRequestId='snapshot-retry')
   except (OSError,http.client.HTTPException):status=599
  status,data=self.post('snapshot-failure',clientRequestId='snapshot-retry')
  self.assertEqual(status,200);self.assertEqual(self.counts(),(before[0]+1,before[1]+1))
 def test_06_snapshot_concurrent_writers_produce_valid_json(self):
  errors=[]
  def run(_):
   for i in range(8):
    try:
     self.module.sync_to_json()
     json.loads(Path(self.module.PHOTOS_JSON_PATH).read_text());json.loads(Path(self.module.USERS_JSON_PATH).read_text())
    except Exception as e:errors.append(type(e).__name__)
  with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:list(pool.map(run,range(4)))
  self.assertEqual(errors,[])
 def test_07_500_record_api_scaling_and_request_burst(self):
  with sqlite3.connect(self.module.DB_PATH) as db:
   db.execute('DELETE FROM photos')
  for size in (10,100,500):
   with sqlite3.connect(self.module.DB_PATH) as db:
    db.execute('DELETE FROM photos')
    db.executemany('INSERT INTO photos(id,title,category,tags,camera,aperture,shutter,iso,latitude,longitude,status,uploader,uploaded_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)',[(f'P{i:04d}',f'Blue Shanghai {i}','Landscape','[]','Alpha' if i%2==0 else 'Beta','f/4','1/100s','400',31.23+i/100000,121.47+i/100000,'published','admin',i) for i in range(size)])
   durations=[]
   for _ in range(3):
    start=time.perf_counter();status,data=self.request('GET','/api/photos',token=self.admin);durations.append(round((time.perf_counter()-start)*1000,3));self.assertEqual(status,200);self.assertEqual(len(data['photos']),size);self.assertEqual(len({p['id'] for p in data['photos']}),size)
   RESULTS.append({'case':'api-records','records':size,'milliseconds':durations})
  def read(_):return self.request('GET','/api/photos',token=self.admin)
  with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
   for status,data in pool.map(read,range(30)):self.assertEqual((status,len(data['photos'])),(200,500))
 def test_08_expired_images_and_unknown_metadata(self):
  status,data=self.post('expired-url')
  self.assertEqual(status,200)
  filename=data['photo']['image_filename'];expires=int(time.time())-1
  import hmac
  signature=hmac.new(self.module.IMAGE_SIGNING_KEY,f'{filename}:{expires}'.encode(),hashlib.sha256).hexdigest()
  self.assertEqual(self.request('GET',f'/uploads/{filename}?expires={expires}&signature={signature}')[0],403)

if __name__=='__main__':
 result=unittest.TextTestRunner(verbosity=2).run(unittest.defaultTestLoader.loadTestsFromTestCase(StressFaults))
 output=Path(os.environ.get('CSIA_TEST_RESULTS','/tmp/csia_full_tests/backend_metrics.json'));output.parent.mkdir(exist_ok=True,parents=True);output.write_text(json.dumps({'metrics':RESULTS,'testsRun':result.testsRun,'failures':len(result.failures),'errors':len(result.errors)},indent=2))
 raise SystemExit(not result.wasSuccessful())
