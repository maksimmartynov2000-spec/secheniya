#!/usr/bin/env python3
"""Собирает index.html: каркас src/page.html + стили src/style.css + все src/js/*.js по алфавиту (одна общая область).

Метка сборки берётся из прежнего index.html: если содержимое не изменилось,
tools/stamp.py оставит её прежней и приложения у учеников зря не перезагрузятся.

Запуск: python3 tools/build.py                 — собрать index.html (потом python3 tools/stamp.py)
        python3 tools/build.py --out=путь.html — собрать в другой файл (для отладки)
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'src'
META = re.compile(r'(<meta name="app-build" content=")([^"]*)(">)')


def main() -> int:
    out = ROOT / 'index.html'
    for a in sys.argv[1:]:
        if a.startswith('--out='):
            out = (ROOT / a[6:]).resolve()
    page = (SRC / 'page.html').read_text(encoding='utf-8')
    css = (SRC / 'style.css').read_text(encoding='utf-8')
    parts = []
    for f in sorted((SRC / 'js').glob('*.js')):
        txt = f.read_text(encoding='utf-8').replace("'use strict';\n", '', 1)
        parts.append(f'// ===== {f.name} =====\n{txt}')
    js = '\n'.join(parts)
    if '</script' in js.lower():
        print('в скрипте встречается </script — сборка сломает страницу')
        return 2
    html = page.replace('/*@CSS@*/', css).replace('/*@JS@*/', js)
    old = out.read_text(encoding='utf-8') if out.exists() else ''
    m = META.search(old)
    if m:
        html = META.sub(lambda x: x.group(1) + m.group(2) + x.group(3), html, count=1)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html, encoding='utf-8')
    print(f'{out.relative_to(ROOT) if out.is_relative_to(ROOT) else out}: {len(html.encode("utf-8")) // 1024} КБ')
    return 0


if __name__ == '__main__':
    sys.exit(main())
