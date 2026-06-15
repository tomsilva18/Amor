import os
import json

# Listar fotos da pasta
fotos_dir = 'fotos'
fotos_list = [f for f in os.listdir(fotos_dir) if f.lower().endswith(('.png', '.jpg', '.jpeg', '.gif', '.bmp'))]

# Criar arquivo JSON
with open('fotos_list.json', 'w', encoding='utf-8') as f:
    json.dump({'fotos': fotos_list}, f, ensure_ascii=False, indent=2)

print(f"✅ Encontradas {len(fotos_list)} fotos")
print(f"📸 Lista salva em fotos_list.json")

