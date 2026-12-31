# اختبار تكامل للـ API: شغّله بعد استيراد database/durar_cafe.sql من جديد
# وتشغيل الخلفية، مثال:
#   DB_HOST=127.0.0.1 DB_PORT=3307 php -S 127.0.0.1:8080 -t backend
#   python3 tests/api_test.py
# ملاحظة: الاختبار يعدّل بيانات تجريبية، لذا أعد استيراد SQL قبل تشغيله من جديد.
import json, urllib.request, urllib.error, http.cookiejar

import os
BASE=os.environ.get('DURAR_API_URL','http://127.0.0.1:8080')
def client():
    cj=http.cookiejar.CookieJar()
    return urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj))
def req(op, method, path, body=None):
    data=json.dumps(body).encode() if body is not None else None
    r=urllib.request.Request(BASE+path, data=data, method=method,
        headers={'Content-Type':'application/json','Origin':'http://localhost:5173'})
    try:
        with op.open(r) as resp:
            return resp.status, json.loads(resp.read().decode())
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read().decode())

checks=[]
def check(name, cond, extra=''):
    checks.append((name,bool(cond),extra))
    print(('PASS' if cond else 'FAIL'), name, extra)

anon=client(); cust=client(); admin=client(); new=client()
s,d=req(anon,'GET','/test.php'); check('test.php db', s==200 and d['success'], str(d))
s,d=req(anon,'GET','/products.php'); check('products public 15', s==200 and len(d['products'])==15 and d['products'][0]['category']=='المشروبات الساخنة')
s,d=req(anon,'GET','/categories.php'); check('categories 5', s==200 and len(d['categories'])==5)
s,d=req(anon,'GET','/cart.php'); check('cart requires login 401', s==401)
s,d=req(anon,'POST','/add_product.php',{'name':'x','category_id':1,'price':1,'stock':1}); check('anon add product 401', s==401)

s,d=req(new,'POST','/auth_register.php',{'name':'مستخدم اختبار','email':'test@durar.local','password':'secret123'})
check('register customer', s==201 and d['user']['role']=='customer', str(d))
s,d=req(new,'POST','/auth_register.php',{'name':'مكرر','email':'test@durar.local','password':'secret123'})
# note: same session, duplicate email
check('duplicate email 409', s==409, str(s))
s,d=req(cust,'POST','/auth_login.php',{'email':'customer@durar.local','password':'wrong'})
check('wrong password 401', s==401)
s,d=req(cust,'POST','/auth_login.php',{'email':'customer@durar.local','password':'customer123'})
check('customer login', s==200 and d['user']['role']=='customer')
s,d=req(cust,'GET','/auth_me.php'); check('auth_me customer', s==200 and d['user']['email']=='customer@durar.local')
s,d=req(cust,'POST','/add_product.php',{'name':'x','category_id':1,'price':1,'stock':1})
check('customer add product forbidden 403', s==403, str(d))
s,d=req(cust,'GET','/admin_users.php'); check('customer admin_users 403', s==403)

s,d=req(cust,'POST','/cart.php',{'product_id':1,'quantity':2}); check('cart add', s==200 and d['items'][0]['quantity']==2 and d['total']==2600, str(d.get('total')))
s,d=req(cust,'POST','/cart.php',{'product_id':1,'quantity':1}); check('cart increment', d['items'][0]['quantity']==3)
s,d=req(cust,'PUT','/cart.php',{'product_id':1,'quantity':1}); check('cart set quantity', d['items'][0]['quantity']==1)
s,d=req(cust,'POST','/cart.php',{'product_id':15,'quantity':2}); check('cart second item', len(d['items'])==2 and d['total']==2500, str(d.get('total')))
s,d=req(cust,'POST','/favorites.php',{'product_id':3}); check('favorite add', s==200 and len(d['items'])==1)
s,d=req(cust,'GET','/favorites.php'); check('favorite persists', len(d['items'])==1 and d['items'][0]['id']==3)

s,d=req(cust,'POST','/orders.php',{}); check('create order', s==201 and d['order']['total']==2500, str(d))
order_id=d['order']['id']
s,d=req(cust,'GET','/cart.php'); check('cart cleared after order', d['items']==[])
s,d=req(cust,'GET','/orders.php'); check('customer orders incl new+seed', s==200 and len(d['orders'])==2 and any(o['id']==order_id and len(o['items'])==2 for o in d['orders']))
s,d=req(anon,'GET','/products.php'); stock1=[p for p in d['products'] if p['id']==1][0]['stock']
check('stock decremented 20->19', stock1==19, str(stock1))
s,d=req(cust,'PUT','/order_status.php',{'id':order_id,'status':'preparing'})
check('customer cannot set preparing 403', s==403)
s,d=req(cust,'PUT','/order_status.php',{'id':order_id,'status':'cancelled'})
check('customer cancels own pending', s==200, str(d))
s,d=req(anon,'GET','/products.php'); stock1=[p for p in d['products'] if p['id']==1][0]['stock']
check('stock restored after cancel', stock1==20, str(stock1))
s,d=req(cust,'DELETE','/favorites.php',{'product_id':3}); check('favorite remove', d['items']==[])
s,d=req(cust,'POST','/orders.php',{}); check('empty cart order 409', s==409)

s,d=req(admin,'POST','/auth_login.php',{'email':'admin@durar.local','password':'admin123'})
check('admin login', s==200 and d['user']['role']=='admin')
s,d=req(admin,'GET','/admin_stats.php'); check('admin stats', s==200 and d['stats']['products']==15 and d['stats']['users']==3, str(d.get('stats')))
s,d=req(admin,'POST','/category_save.php',{'name':'تصنيف اختبار'}); check('category create', s==201, str(d)); cat_id=d.get('id')
s,d=req(admin,'PUT','/category_save.php',{'id':cat_id,'name':'تصنيف اختبار معدل'}); check('category update', s==200)
s,d=req(admin,'POST','/add_product.php',{'name':'منتج اختبار','description':'وصف','price':999,'category_id':cat_id,'image':'/products/v60.jpg','stock':5})
check('product create', s==201, str(d)); prod_id=d.get('id')
s,d=req(admin,'DELETE','/category_delete.php',{'id':cat_id}); check('delete category with products 409', s==409)
s,d=req(admin,'PUT','/update_product.php',{'id':prod_id,'name':'منتج اختبار معدل','description':'وصف2','price':1111,'category_id':1,'image':'/products/v60.jpg','stock':7})
check('product update', s==200)
s,d=req(admin,'GET','/products.php'); p=[x for x in d['products'] if x['id']==prod_id][0]
check('product updated values', p['name']=='منتج اختبار معدل' and p['price']==1111 and p['stock']==7)
s,d=req(admin,'DELETE','/delete_product.php',{'id':prod_id}); check('product delete', s==200)
s,d=req(admin,'DELETE','/category_delete.php',{'id':cat_id}); check('category delete', s==200)
s,d=req(admin,'GET','/orders.php'); check('admin sees all orders', s==200 and len(d['orders'])==2)
s,d=req(admin,'PUT','/order_status.php',{'id':1,'status':'preparing'}); check('admin order status', s==200)
s,d=req(admin,'PUT','/order_status.php',{'id':1,'status':'completed'}); check('admin order completed', s==200)
s,d=req(admin,'GET','/admin_users.php'); check('admin users list', s==200 and len(d['users'])==3)
test_user=[u for u in d['users'] if u['email']=='test@durar.local'][0]
s,d=req(admin,'PUT','/admin_user_update.php',{'id':test_user['id'],'name':'مستخدم اختبار','email':'test@durar.local','role':'admin'})
check('promote user to admin', s==200)
s,d=req(admin,'PUT','/admin_user_update.php',{'id':1,'name':'مدير درر','email':'admin@durar.local','role':'customer'})
check('cannot demote self 409', s==409)
s,d=req(admin,'DELETE','/admin_user_delete.php',{'id':test_user['id']}); check('delete user', s==200)
s,d=req(admin,'POST','/auth_logout.php',{}); check('admin logout', s==200)
s,d=req(admin,'GET','/auth_me.php'); check('me after logout 401', s==401)
s,d=req(cust,'POST','/auth_logout.php',{}); check('customer logout', s==200)

failed=[c for c in checks if not c[1]]
print(f"\n{len(checks)-len(failed)}/{len(checks)} checks passed")
raise SystemExit(1 if failed else 0)
