"""
Busca as últimas notícias do mercado financeiro em português (feeds RSS públicos)
e grava em data/news.json, que o site lê sem precisar de API.

Roda automaticamente pelo GitHub Actions (.github/workflows/publicar.yml).
Para rodar manualmente:  python scripts/fetch_news.py data/news.json
Usa só a biblioteca padrão do Python.
"""
import json
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from html import unescape

FEEDS = [
    # (nome exibido, url) — se um feed falhar, os outros continuam
    ("InfoMoney", "https://www.infomoney.com.br/economia/feed/"),
    ("Google Notícias", "https://news.google.com/rss/search?q=d%C3%B3lar+OR+c%C3%A2mbio+OR+cr%C3%A9dito+OR+financiamento+imobili%C3%A1rio+OR+juros&hl=pt-BR&gl=BR&ceid=BR:pt-419"),
]
MAX_ITEMS = 12
UA = "Mozilla/5.0 (compatible; BlackRossNewsBot/1.0)"
# Fontes ignoradas (redes sociais e vídeos não são notícia) e tamanho máximo do título
BLOCKED_SOURCES = {"instagram", "facebook", "youtube", "tiktok", "x", "twitter", "linkedin"}
MAX_TITLE = 160
# Manchetes de recomendação de investimento não combinam com um correspondente bancário
BLOCKED_WORDS = ("recomenda", "carteira", "dividendo", "ações para", "ação para", "comprar ou vender", "vale a pena investir", "onde investir", "small caps", "criptomoeda", "bitcoin")


def clean(text):
    text = re.sub(r"<[^>]+>", "", unescape(text or "")).strip()
    return re.sub(r"\s+", " ", text)


def parse_date(value):
    try:
        dt = parsedate_to_datetime(value)
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt
    except Exception:
        return None


def read_feed(name, url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=20) as resp:
        root = ET.fromstring(resp.read())
    items = []
    for it in root.iter("item"):
        title = clean(it.findtext("title"))
        link = (it.findtext("link") or "").strip()
        date = parse_date(it.findtext("pubDate") or "")
        source = name
        src = it.find("source")
        if src is not None and src.text:          # Google Notícias informa o veículo original
            source = clean(src.text)
            title = re.sub(r"\s+-\s+" + re.escape(source) + r"$", "", title)
        if source.lower() in BLOCKED_SOURCES or len(title) > MAX_TITLE or any(w in title.lower() for w in BLOCKED_WORDS):
            continue
        if title and link.startswith("http") and date:
            items.append({"title": title, "link": link, "source": source, "date": date})
    return items


def main(out_path):
    all_items, seen = [], set()
    for name, url in FEEDS:
        try:
            got = read_feed(name, url)
            print(f"{name}: {len(got)} itens")
        except Exception as exc:
            print(f"{name}: falhou ({exc})")
            continue
        for item in got:
            key = re.sub(r"\W+", "", item["title"].lower())[:80]
            if key not in seen:
                seen.add(key)
                all_items.append(item)

    all_items.sort(key=lambda i: i["date"], reverse=True)
    data = {
        "updated": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "items": [
            {**i, "date": i["date"].astimezone(timezone.utc).isoformat(timespec="seconds")}
            for i in all_items[:MAX_ITEMS]
        ],
    }
    if not data["items"]:
        print("Nenhuma notícia obtida; mantendo arquivo anterior.")
        return
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
    print(f"Gravado {out_path} com {len(data['items'])} notícias")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "data/news.json")
