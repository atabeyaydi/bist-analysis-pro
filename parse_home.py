import re

with open("/tmp/Home.tsx", "r") as f:
    content = f.read()

sections = re.findall(r'<section id="([^"]+)"', content)
print("Sections:", sections)

header = re.findall(r'<header[^>]*>', content)
print("Has header?", bool(header))

# Let's find localizedSectorData
if "localizedSectorData" in content:
    print("Has localizedSectorData")

if "localizedPestel" in content:
    print("Has localizedPestel")
