"""Copy Tabler icons (MIT) into the theme under FreshRSS icon names.

Usage: python3 tools/build-icons.py <path to @tabler/icons package/icons>
"""
import pathlib
import re
import sys

SRC = pathlib.Path(sys.argv[1])
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'Niltavi' / 'icons'
EXT_OUT = ROOT / 'xExtension-NiltaviTheme' / 'static' / 'icons'  # icons only the extension uses
INK = '#283e38'
ACCENT = '#3a5cf4'
GOLD = '#e6bd41'

# FreshRSS icon name -> (Tabler style, Tabler name, color)
ICONS = {
	'add': ('outline', 'plus', INK),
	'all': ('outline', 'list', INK),
	'bookmark-add': ('outline', 'bookmark-plus', INK),
	'bookmark-tag': ('outline', 'bookmarks', INK),
	'category': ('outline', 'folder', INK),
	'close': ('outline', 'x', INK),
	'configure': ('outline', 'settings', INK),
	'debug': ('outline', 'bug', INK),
	'down': ('outline', 'chevron-down', INK),
	'error': ('outline', 'alert-circle', INK),
	'help': ('outline', 'help-circle', INK),
	'important': ('outline', 'pinned', INK),
	'key': ('outline', 'key', INK),
	'label': ('outline', 'tag', INK),
	'link': ('outline', 'external-link', INK),
	'login': ('outline', 'login', INK),
	'logout': ('outline', 'logout', INK),
	'look': ('outline', 'eye', INK),
	'next': ('outline', 'chevron-right', INK),
	'non-starred': ('outline', 'star', INK),
	'notice': ('outline', 'info-circle', INK),
	'opml-dyn': ('outline', 'bolt', INK),
	'opml': ('outline', 'file-export', INK),
	'prev': ('outline', 'chevron-left', INK),
	'read': ('outline', 'mail-opened', INK),
	'refresh': ('outline', 'refresh', INK),
	'rss': ('outline', 'rss', INK),
	'search': ('outline', 'search', INK),
	'share': ('outline', 'share', INK),
	'sort-down': ('outline', 'sort-descending', INK),
	'sort-up': ('outline', 'sort-ascending', INK),
	'starred': ('filled', 'star', GOLD),
	'stats': ('outline', 'chart-bar', INK),
	'tag': ('outline', 'hash', INK),
	'unread': ('filled', 'mail', ACCENT),
	'up': ('outline', 'chevron-up', INK),
	'view-global': ('outline', 'layout-grid', INK),
	'view-normal': ('outline', 'list', INK),
	'view-reader': ('outline', 'book', INK),
	'warning': ('outline', 'alert-triangle', INK),
	# Views added by the NiltaviTheme extension (written to EXT_OUT)
	'nt-cards': ('outline', 'layout-cards', INK),
	'nt-timeline': ('outline', 'timeline-event', INK),
}

OUT.mkdir(parents=True, exist_ok=True)
EXT_OUT.mkdir(parents=True, exist_ok=True)
EXTENSION_ONLY = {'nt-cards', 'nt-timeline'}
for name, (style, tabler, color) in ICONS.items():
	svg = (SRC / style / f'{tabler}.svg').read_text()
	svg = re.sub(r'\s*class="[^"]*"', '', svg)
	svg = re.sub(r'(width|height)="24"', r'\1="16"', svg)
	svg = svg.replace('currentColor', color).replace('stroke-width="2"', 'stroke-width="1.75"')
	svg = re.sub(r'>\s+<', '><', svg.strip())
	svg = re.sub(r'\s+', ' ', svg)
	((EXT_OUT if name in EXTENSION_ONLY else OUT) / f'{name}.svg').write_text(svg + '\n')
print(len(ICONS), 'icons written to', OUT)
