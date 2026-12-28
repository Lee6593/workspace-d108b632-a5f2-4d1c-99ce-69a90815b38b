#!/bin/bash
# End-to-end runtime test for MonoStore (storefront + admin).
set -u
BASE="http://localhost:3100"
PASS=0; FAIL=0

check() { # name, expected, actual
  if [ "$2" = "$3" ]; then PASS=$((PASS+1)); echo "PASS  $1";
  else FAIL=$((FAIL+1)); echo "FAIL  $1  (expected [$2] got [$3])"; fi
}
contains() { # name, haystack-file, needle
  if grep -q "$3" "$2"; then PASS=$((PASS+1)); echo "PASS  $1";
  else FAIL=$((FAIL+1)); echo "FAIL  $1  (missing: $3)"; fi
}

cd /tmp && rm -f cust.txt admin.txt sub.txt

echo "=== STOREFRONT ==="
curl -s "$BASE/" > home.html
check "GET / status" 200 "$(curl -s -o /dev/null -w '%{http_code}' "$BASE/")"
contains "home shows product" home.html "Umbreon VMAX"
contains "home shows HOME_TOP banner" home.html "New arrivals every week"
contains "home theme is white by default" home.html 'data-theme="white"'
contains "home uses 4-col grid" home.html 'cols-4'
check "product page status" 200 "$(curl -s -o /dev/null -w '%{http_code}' "$BASE/product/umbreon-vmax-psa10")"
contains "product page (select attr)" <(curl -s "$BASE/product/umbreon-vmax-psa10") "Grade"

echo "=== CUSTOMER FLOW ==="
R=$(curl -s -o /dev/null -w '%{http_code}' -X POST "$BASE/api/auth/register" -H "Content-Type: application/json" \
  -d '{"name":"Test Customer","email":"test@example.com","password":"password123","phone":"+65 9123 4567","address":"12 Orchard Rd, Singapore 238801"}')
check "register customer" 200 "$R"
curl -s -c cust.txt -X POST "$BASE/api/auth/register" -H "Content-Type: application/json" \
  -d '{"name":"Test Customer","email":"test2@example.com","password":"password123"}' > /dev/null

# login (fresh cookie jar)
R=$(curl -s -c cust.txt -o /dev/null -w '%{http_code}' -X POST "$BASE/api/auth/login" -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}')
check "login customer" 200 "$R"
contains "me endpoint returns user" <(curl -s -b cust.txt "$BASE/api/auth/me") "test@example.com"

# place an order (1x product 1)
ORDER=$(curl -s -b cust.txt -X POST "$BASE/api/orders" -H "Content-Type: application/json" \
  -d '{"items":[{"productId":1,"qty":1,"attrs":{"Grade":"PSA 10"}}],"address":"12 Orchard Rd, Singapore 238801","phone":"+65 9123 4567","note":"test order"}')
echo "order response: $ORDER"
OID=$(echo "$ORDER" | node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>{try{console.log(JSON.parse(d).orderId)}catch(e){console.log('ERROR')}})")
check "order created (id=1)" "1" "$OID"
check "order page status" 200 "$(curl -s -b cust.txt -o /dev/null -w '%{http_code}' "$BASE/order/1")"
contains "order page shows x qty format" <(curl -s -b cust.txt "$BASE/order/1") "× 1"
contains "account lists order" <(curl -s -b cust.txt "$BASE/account") "Order"
check "guest checkout redirects to login" 307 "$(curl -s -o /dev/null -w '%{http_code}' "$BASE/checkout")"
R=$(curl -s -b cust.txt -o /dev/null -w '%{http_code}' "$BASE/checkout")
check "logged-in checkout page" 200 "$R"

echo "=== ADMIN: MASTER ==="
R=$(curl -s -c admin.txt -o /dev/null -w '%{http_code}' -X POST "$BASE/api/admin/login" -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin12345"}')
check "master admin login" 200 "$R"
check "admin dashboard" 200 "$(curl -s -b admin.txt -o /dev/null -w '%{http_code}' "$BASE/admin")"
contains "dashboard shows order" <(curl -s -b admin.txt "$BASE/admin") "Low stock"
check "unauthed admin redirects" 307 "$(curl -s -o /dev/null -w '%{http_code}' "$BASE/admin")"

# switch theme to black + 2 columns
R=$(curl -s -b admin.txt -o /dev/null -w '%{http_code}' -X PUT "$BASE/api/admin/design" -H "Content-Type: application/json" -d '{"theme":"black","productColumns":2}')
check "set theme black + 2 columns" 200 "$R"
contains "home now black theme" <(curl -s "$BASE/") 'data-theme="black"'
contains "home now 2-col grid" <(curl -s "$BASE/") 'cols-2'

# create a product and see it on the storefront
R=$(curl -s -b admin.txt -o /dev/null -w '%{http_code}' -X POST "$BASE/api/admin/products" -H "Content-Type: application/json" \
  -d '{"name":"Test Espeon VMAX","price":420,"stock":3,"lowStockThreshold":2,"images":"/product/sample-sylveon.svg","attributes":[{"name":"Grade","type":"select","options":["PSA 8","PSA 9"]},{"name":"Set","type":"text","value":"Evolving Skies"}]}')
check "admin creates product" 200 "$R"
contains "new product appears on home" <(curl -s "$BASE/") "Test Espeon VMAX"

# banner create + shows on storefront
R=$(curl -s -b admin.txt -o /dev/null -w '%{http_code}' -X POST "$BASE/api/admin/banners" -H "Content-Type: application/json" \
  -d '{"placement":"HOME_TOP","title":"Test Banner XYZ","subtitle":"sub","buttonText":"Go","link":"/#products"}')
check "admin creates banner" 200 "$R"
contains "new banner appears on home" <(curl -s "$BASE/") "Test Banner XYZ"

# sub-admin creation + role restrictions
R=$(curl -s -b admin.txt -o /dev/null -w '%{http_code}' -X POST "$BASE/api/admin/admins" -H "Content-Type: application/json" \
  -d '{"username":"sarah_design","password":"sarahpass123","role":"DESIGN_ADMIN"}')
check "master creates sub-admin" 200 "$R"
R=$(curl -s -c sub.txt -o /dev/null -w '%{http_code}' -X POST "$BASE/api/admin/login" -H "Content-Type: application/json" -d '{"username":"sarah_design","password":"sarahpass123"}')
check "sub-admin login" 200 "$R"
check "sub-admin sees design page" 200 "$(curl -s -b sub.txt -o /dev/null -w '%{http_code}' "$BASE/admin/design")"
check "sub-admin blocked from products page (redirect)" 307 "$(curl -s -b sub.txt -o /dev/null -w '%{http_code}' "$BASE/admin/products")"
R=$(curl -s -b sub.txt -o /dev/null -w '%{http_code}' -X POST "$BASE/api/admin/products" -H "Content-Type: application/json" -d '{"name":"Hack","price":1}')
check "sub-admin blocked from products API (403)" 403 "$R"
R=$(curl -s -b sub.txt -o /dev/null -w '%{http_code}' -X PUT "$BASE/api/admin/settings" -H "Content-Type: application/json" -d '{"storeName":"Hacked"}')
check "sub-admin blocked from master settings (403)" 403 "$R"
contains "sub-admin sidebar shows only their pages" <(curl -s -b sub.txt "$BASE/admin/design") "Design &amp; Banners"

# delivery admin views order + updates status
curl -s -b admin.txt -o /dev/null -X POST "$BASE/api/admin/admins" -H "Content-Type: application/json" -d '{"username":"dave_delivery","password":"davepass123","role":"DELIVERY_ADMIN"}'
curl -s -c del.txt -o /dev/null -X POST "$BASE/api/admin/login" -H "Content-Type: application/json" -d '{"username":"dave_delivery","password":"davepass123"}'
contains "delivery sees encrypted address decrypted" <(curl -s -b del.txt "$BASE/admin/delivery") "Orchard Rd"
R=$(curl -s -b del.txt -o /dev/null -w '%{http_code}' -X PATCH "$BASE/api/admin/orders/1" -H "Content-Type: application/json" -d '{"status":"SHIPPED"}')
check "delivery updates order status" 200 "$R"
contains "order page shows shipped" <(curl -s -b cust.txt "$BASE/order/1") "SHIPPED"

# backup endpoint security
check "backup rejected without secret" 401 "$(curl -s -o /dev/null -w '%{http_code}' "$BASE/api/cron/backup")"
check "backup with secret" 200 "$(curl -s -o /dev/null -w '%{http_code}' -H "Authorization: Bearer cron-test-secret" "$BASE/api/cron/backup")"
contains "backup contains tables" <(curl -s -H "Authorization: Bearer cron-test-secret" "$BASE/api/cron/backup") "restockLogs"

echo ""
echo "RESULTS: $PASS passed, $FAIL failed"
