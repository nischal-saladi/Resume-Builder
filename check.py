import re

with open('app.js', encoding='utf-8') as f:
    app = f.read()

with open('index.html', encoding='utf-8') as f:
    html = f.read()

ids_in_html = set(re.findall(r'id="([^"]+)"', html))
ids_in_app = re.findall(r"document\.getElementById\('([^']+)'\)", app)

for ID in ids_in_app:
    if ID not in ids_in_html:
        print('Missing ID in HTML:', ID)
