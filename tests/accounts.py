"""Prueba de integración contra una instalación de pruebas con HTTPS y correo de prueba."""
import os, json, ssl, secrets, urllib.request, urllib.error, http.cookiejar
url=os.environ['TEST_URL'].rstrip('/')+'/api.php'
assert url.startswith('https://')
def client():
    return urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
def call(opener,action=None,csrf='',status=200,**data):
    req=urllib.request.Request(url,None if not action else json.dumps(dict(action=action,**data)).encode(),{'Content-Type':'application/json','X-CSRF-Token':csrf})
    try: resp=opener.open(req,timeout=15)
    except urllib.error.HTTPError as ex: resp=ex
    body=json.load(resp)
    assert resp.status==status,(resp.status,body)
    return body
guest=client()
session=call(guest)
assert session['enabled'] and not session['user']
call(guest,'history',status=403)
call(guest,'history',session['csrf'],401)
for i in range(2):
    session=call(guest)
    nick='test_'+secrets.token_hex(5)
    email=nick+'@example.invalid'
    password=secrets.token_hex(16)
    call(guest,'register',session['csrf'],nick=nick,email=email,password=password,accept=True)
    csrf=call(guest)['csrf']
    assert call(guest,'history',csrf)['records']==[]
    if i==0:
        first=(guest,csrf,password,email)
        for _ in range(2):
            call(guest,'save',csrf,key='00000000-0000-4000-8000-000000000001',kind='mayday',title='Test',score=80,detail='Prueba')
        assert len(call(guest,'history',csrf)['records'])==1
        guest=client()
    else: call(guest,'delete',csrf,password=password)
guest,csrf,password,email=first
call(guest,'logout',csrf)
call(guest,'login',call(guest)['csrf'],password=password,email=email)
csrf=call(guest)['csrf']
assert int(call(guest,'history',csrf)['stats']['xp'])==80
call(guest,'delete',csrf,password=password)
assert not call(guest)['user']
print('OK')
