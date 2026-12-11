'use strict';

// Newspaper view: the loaded posts laid out page by page on a 24-column grid.
// Each page is packed lane by lane; a post too long for one page becomes its own section (专版),
// flowing through fixed-height columns across as many pages as it needs.
(() => {
	const GRID = 24;
	const ROW = 8;
	const LOOKAHEAD = 8;
	const root = document.documentElement;
	const zh = (root.lang || '').startsWith('zh');
	const L = zh
		? { prev: '上一版', next: '下一版', more: '加载更多', page: n => `第 ${n} 版`, pages: (a, b) => `第 ${a}–${b} 版`, special: '专版', cont: '续', close: '返回', home: '首页', rest: '续读全文' }
		: { prev: 'Previous page', next: 'Next page', more: 'Load more', page: n => `Page ${n}`, pages: (a, b) => `Pages ${a}–${b}`, special: 'Special', cont: 'continued', close: 'Back', home: 'Home', rest: 'Continue reading' };

	const isActive = () => root.classList.contains('nt-view-paper');
	const fullText = () => getComputedStyle(root).getPropertyValue('--nt-paper-mode').trim() === 'full';
	const lanesFor = width => width < 640 ? 1 : width < 1000 ? 2 : width < 1400 ? 3 : width < 1900 ? 4 : 6;
	// A section's columns stay at least this wide, so narrow windows get fewer, readable columns.
	const SECTION_COLUMN = 340;

	const PLACEHOLDER = /\/themes\/icons\/grey\.gif$/;
	const imageSource = img => img.dataset.original || (PLACEHOLDER.test(img.src) ? '' : img.getAttribute('src')) || '';
	const el = (tag, className, text) => {
		const node = document.createElement(tag);
		if (className) {
			node.className = className;
		}
		if (text !== undefined) {
			node.textContent = text;
		}
		return node;
	};

	// ---- Reading posts out of the stream ----
	const cache = new Map();
	function readPost(flux) {
		if (cache.has(flux.id)) {
			const post = cache.get(flux.id);
			post.unread = flux.classList.contains('not_read');
			return post;
		}
		const link = flux.querySelector('.flux_header a.item-element.title');
		const text = flux.querySelector('.flux_content > .content > .text');
		if (!link || !text) {
			return null;
		}
		const titleCopy = link.cloneNode(true);
		titleCopy.querySelectorAll('.author').forEach(node => node.remove());

		const cover = [...text.querySelectorAll('img')].find(img => {
			const width = Number(img.getAttribute('width')) || 0;
			const height = Number(img.getAttribute('height')) || 0;
			return imageSource(img) !== '' && (width === 0 || width >= 120) && (height === 0 || height >= 80);
		});
		const coverSrc = cover ? imageSource(cover) : '';

		const body = text.cloneNode(true);
		body.removeAttribute('class');
		body.querySelectorAll('[data-niltavi-control], .nt-preview, button, script, style, iframe, video, audio, object, embed, form, input').forEach(node => node.remove());
		let coverDropped = false;
		body.querySelectorAll('img').forEach(img => {
			const src = imageSource(img);
			if (!src || (!coverDropped && src === coverSrc)) {
				coverDropped = coverDropped || src === coverSrc;
				(img.closest('figure') || img).remove();
				return;
			}
			img.src = src;
			['data-original', 'width', 'height', 'srcset', 'sizes', 'style', 'class'].forEach(name => img.removeAttribute(name));
			img.loading = 'lazy';
			img.referrerPolicy = 'no-referrer';
			img.alt = img.alt || '';
		});
		body.querySelectorAll('[style], [class], [id]').forEach(node => {
			node.removeAttribute('style');
			node.removeAttribute('class');
			node.removeAttribute('id');
		});
		body.querySelectorAll('a').forEach(a => {
			a.target = '_blank';
			a.rel = 'noreferrer';
		});

		const time = flux.querySelector('.flux_header time, .bottom .item.date time, time');
		const date = time ? new Date(time.dateTime) : null;
		const sameDay = date && date.toDateString() === new Date().toDateString();
		const dateText = date && !Number.isNaN(date.getTime())
			? new Intl.DateTimeFormat(root.lang || undefined, sameDay
				? { hour: '2-digit', minute: '2-digit', hour12: false }
				: { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).format(date)
			: '';

		const plain = body.textContent.replace(/\s+/g, ' ').trim();
		const post = {
			id: flux.id,
			flux,
			title: titleCopy.textContent.replace(/\s+/g, ' ').trim(),
			href: link.href,
			source: flux.querySelector('.flux_header .item.website .websiteName')?.textContent.trim() ?? '',
			favicon: flux.querySelector('.flux_header .item.website img.favicon')?.getAttribute('src') ?? '',
			date: dateText,
			cover: coverSrc,
			body,
			plain,
			length: plain.length,
			unread: flux.classList.contains('not_read'),
		};
		cache.set(flux.id, post);
		return post;
	}

	// ---- Building blocks ----
	function sourceLine(post, kicker) {
		const line = el('div', 'ntp-source');
		if (kicker) {
			line.append(el('span', 'ntp-kicker', kicker));
		}
		if (post.favicon) {
			const icon = el('img', 'ntp-favicon');
			icon.src = post.favicon;
			icon.alt = '';
			line.append(icon);
		}
		line.append(el('span', 'ntp-site', post.source));
		if (post.date) {
			line.append(el('span', 'ntp-date', post.date));
		}
		return line;
	}

	function titleLink(post, tag, className) {
		const heading = el(tag, className);
		const a = el('a', '', post.title);
		a.href = post.href;
		a.target = '_blank';
		a.rel = 'noreferrer';
		heading.append(a);
		return heading;
	}

	function coverImage(post, className) {
		const img = el('img', className);
		img.src = post.cover;
		img.alt = '';
		img.loading = 'lazy';
		img.referrerPolicy = 'no-referrer';
		img.addEventListener('error', () => img.remove(), { once: true });
		return img;
	}

	// One article block. In excerpt mode the body is plain text cut to `chars`.
	function block(post, { w, lead, banner, full, chars }) {
		const item = el('article', 'ntp-item');
		item.dataset.id = post.id;
		item.style.setProperty('--ntp-cols', String(w));
		item.classList.toggle('ntp-lead', !!lead);
		item.classList.toggle('ntp-banner', !!banner);
		item.classList.toggle('ntp-wide', w >= 2);
		item.classList.toggle('ntp-unread', post.unread);
		item.classList.toggle('ntp-full', !!full);
		item.append(sourceLine(post), titleLink(post, 'h2', 'ntp-title'));
		if (post.cover) {
			item.append(coverImage(post, 'ntp-image'));
		}
		const body = el('div', 'ntp-body');
		if (full) {
			body.append(...post.body.cloneNode(true).childNodes);
		} else if (post.plain) {
			body.append(el('p', '', post.plain.length > chars ? post.plain.slice(0, chars) + '…' : post.plain));
		}
		item.append(body);
		return item;
	}

	// ---- State and frame ----
	let stream;
	let paper;
	let viewport;
	let track;
	let counter;
	let prevButton;
	let nextButton;
	let measurer;
	let pages = [];
	let mainPages = [];
	let index = 0;
	let detail = null;
	let streamName = '';
	let geometry = null;

	function frame() {
		paper = el('div', '');
		paper.id = 'nt-paper';
		viewport = el('div', 'ntp-viewport');
		track = el('div', 'ntp-track');
		viewport.append(track);
		measurer = el('div', 'ntp-measure');
		measurer.setAttribute('aria-hidden', 'true');

		const nav = el('nav', 'ntp-nav');
		const iconBase = (document.querySelector('img.icon[src*="/icons/"]')?.getAttribute('src') ?? '').replace(/[^/]+$/, '');
		const navButton = (name, label) => {
			const button = el('button', 'btn nt-icon-only ntp-turn');
			button.type = 'button';
			button.title = label;
			button.setAttribute('aria-label', label);
			const icon = el('img', 'icon');
			icon.src = iconBase + name + '.svg';
			icon.alt = '';
			button.append(icon);
			return button;
		};
		prevButton = navButton('prev', L.prev);
		nextButton = navButton('next', L.next);
		counter = el('span', 'ntp-counter');
		nav.append(prevButton, counter, nextButton);
		paper.append(viewport, nav, measurer);
		stream.before(paper);

		prevButton.addEventListener('click', () => go(index - 1));
		nextButton.addEventListener('click', () => {
			if (index >= pages.length - 1 && !detail) {
				loadMore();
			} else {
				go(index + 1);
			}
		});

		document.addEventListener('keydown', event => {
			if (!isActive() || event.altKey || event.ctrlKey || event.metaKey || event.target.closest?.('input, textarea, select, [contenteditable]')) {
				return;
			}
			const step = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[event.key];
			if (step) {
				event.preventDefault();
				event.stopPropagation();
				go(index + step);
			} else if (event.key === 'Escape' && detail) {
				closeDetail();
			}
		}, true);

		// Trackpads and wheels turn one page per gesture.
		let wheelLock = 0;
		let wheelSum = 0;
		viewport.addEventListener('wheel', event => {
			event.preventDefault();
			const now = Date.now();
			if (now < wheelLock) {
				return;
			}
			wheelSum += Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
			if (Math.abs(wheelSum) > 40) {
				go(index + Math.sign(wheelSum));
				wheelSum = 0;
				wheelLock = now + 650;
			}
		}, { passive: false });

		let touchX = null;
		viewport.addEventListener('touchstart', event => {
			touchX = event.touches.length === 1 ? event.touches[0].clientX : null;
		}, { passive: true });
		viewport.addEventListener('touchend', event => {
			if (touchX === null) {
				return;
			}
			const dx = event.changedTouches[0].clientX - touchX;
			touchX = null;
			if (Math.abs(dx) > 48) {
				go(index + (dx < 0 ? 1 : -1));
			}
		}, { passive: true });

		// In excerpt mode, a block opens its full text as a section; its title still opens the original.
		track.addEventListener('click', event => {
			const item = event.target.closest('.ntp-item:not(.ntp-full), .ntp-item.ntp-cut');
			if (!item || event.target.closest('a, button')) {
				return;
			}
			openDetail(item.dataset.id);
		});
	}

	// The bottom tab bar (phones) is reserved in CSS, since it may be added after this runs.
	function sizePaper() {
		paper.style.setProperty('--ntp-top', Math.round(paper.getBoundingClientRect().top + window.scrollY) + 'px');
	}

	function go(target) {
		index = Math.max(0, Math.min(pages.length - 1, target));
		track.style.transform = `translateX(${-100 * index}%)`;
		pages.forEach((page, i) => page.toggleAttribute('inert', i !== index));
		counter.textContent = pages.length ? `${index + 1} / ${pages.length}` : '';
		prevButton.disabled = index === 0;
		const more = !detail && index === pages.length - 1 && document.getElementById('load_more');
		nextButton.disabled = index >= pages.length - 1 && !more;
		nextButton.title = more ? L.more : L.next;
		nextButton.setAttribute('aria-label', nextButton.title);
	}

	function loadMore() {
		const button = document.getElementById('load_more');
		if (button && !button.disabled) {
			button.click();
		}
	}

	// ---- Pages ----
	function page(number, span = 1) {
		const section = el('section', 'ntp-page');
		const mast = el('header', 'ntp-mast');
		mast.append(
			el('span', 'ntp-mast-name', streamName),
			el('span', 'ntp-mast-date', new Intl.DateTimeFormat(root.lang || undefined, { dateStyle: 'full' }).format(new Date())),
			el('span', 'ntp-mast-no', span > 1 ? L.pages(number, number + span - 1) : L.page(number)),
		);
		section.append(mast);
		return section;
	}

	// Grid size, read from a real (empty) page so padding and masthead are accounted for.
	function measureGeometry() {
		const probe = page(1);
		const grid = el('div', 'ntp-grid');
		probe.append(grid);
		track.append(probe);
		const width = grid.clientWidth;
		const height = grid.clientHeight;
		probe.remove();
		paper.style.setProperty('--ntp-grid-h', height + 'px');
		const lanes = lanesFor(width);
		return { width, height, lanes, unit: GRID / lanes, laneWidth: width / lanes, rows: Math.floor(height / ROW) };
	}

	function measure(node, width) {
		node.style.width = width + 'px';
		measurer.append(node);
		const height = node.getBoundingClientRect().height;
		node.remove();
		node.style.width = '';
		return height;
	}

	// How each post is set: lanes wide, rows tall, and whether its text may be cut to fit.
	function plan(post, g, full) {
		const width = w => g.laneWidth * w;
		if (full) {
			for (let w = 1; w <= g.lanes; w++) {
				const rows = Math.ceil(measure(block(post, { w, full: true }), width(w)) / ROW);
				// The narrowest width at which the whole post fits the page height, like a newspaper column.
				if (rows <= g.rows) {
					// Cut short to fill a page's last gap, it continues in its own section.
					const head = Math.ceil((measure(block(post, { w, chars: 0 }), width(w)) + 120) / ROW);
					return { post, w, rows, min: Math.max(head, Math.ceil(rows * 0.4)), flexible: true, cuttable: true };
				}
			}
			return { post, special: true };
		}
		const w = post.length > 2400 && g.lanes >= 3 ? 2 : 1;
		const chars = 90 * w;
		const rows = Math.ceil(measure(block(post, { w, chars }), width(w)) / ROW);
		const head = Math.ceil((measure(block(post, { w, chars: 0 }), width(w)) + 48) / ROW);
		return { post, w, rows, min: Math.min(rows, head), flexible: true };
	}

	// Pages take turns: lead on the left, lead on the right, lead across the top.
	function leadPlan(entry, g, variant) {
		const banner = variant === 2 && g.lanes >= 3;
		const w = banner ? g.lanes : g.lanes >= 4 ? g.lanes / 2 : g.lanes >= 3 ? 2 : g.lanes;
		const chars = 120 * w;
		const width = g.laneWidth * w;
		const rows = Math.ceil(measure(block(entry.post, { w, lead: true, banner, chars }), width) / ROW);
		const head = Math.ceil((measure(block(entry.post, { w, lead: true, banner, chars: 0 }), width) + 48) / ROW);
		const cap = Math.floor(g.rows * (banner ? 0.55 : 0.75));
		const x = variant === 1 && !banner ? g.lanes - w : 0;
		return { ...entry, w, x, lead: true, banner, rows: Math.max(Math.min(rows, head), Math.min(rows, cap)), min: Math.min(rows, head) };
	}

	function pack(posts, g, full) {
		const queue = posts.map((post, order) => ({ ...plan(post, g, full), order }));
		const out = [];
		let number = 1;
		const specials = queue.filter(entry => entry.special);
		let rest = queue.filter(entry => !entry.special);

		const flushSpecials = upTo => {
			while (specials.length && specials[0].order <= upTo) {
				const built = sectionPages(specials.shift().post, g, number);
				out.push(...built);
				number += built.reduce((sum, p) => sum + Number(p.dataset.span || 1), 0);
			}
		};

		while (rest.length) {
			flushSpecials(rest[0].order - 1);
			const sky = new Array(g.lanes).fill(0);
			const placed = [];

			// Excerpt pages open with a lead story: the first post with a picture.
			if (!full && g.lanes >= 2) {
				const pick = rest.slice(0, LOOKAHEAD).findIndex(entry => entry.post.cover);
				if (pick >= 0) {
					const lead = leadPlan(rest[pick], g, (number - 1) % 3);
					placed.push({ ...lead, y: 0 });
					for (let x = lead.x; x < lead.x + lead.w; x++) {
						sky[x] = lead.rows;
					}
					rest.splice(pick, 1);
				}
			}

			for (;;) {
				let done = true;
				for (let k = 0; k < Math.min(LOOKAHEAD, rest.length); k++) {
					const entry = rest[k];
					let best = null;
					for (let x = 0; x + entry.w <= g.lanes; x++) {
						const y = Math.max(...sky.slice(x, x + entry.w));
						if (!best || y < best.y) {
							best = { x, y };
						}
					}
					let rows = entry.rows;
					if (best.y + rows > g.rows) {
						if (entry.flexible && g.rows - best.y >= entry.min) {
							rows = g.rows - best.y;
						} else if (placed.length === 0) {
							rows = g.rows;
						} else {
							continue;
						}
					}
					placed.push({ ...entry, rows, x: best.x, y: best.y, cut: entry.cuttable && rows < entry.rows });
					for (let x = best.x; x < best.x + entry.w; x++) {
						sky[x] = best.y + rows;
					}
					rest.splice(k, 1);
					done = false;
					break;
				}
				if (done || !rest.length) {
					break;
				}
			}

			// Each block grows down to the next block below it, or to the foot of the page.
			placed.forEach(p => {
				let limit = g.rows;
				placed.forEach(q => {
					if (q !== p && q.x < p.x + p.w && p.x < q.x + q.w && q.y >= p.y + p.rows) {
						limit = Math.min(limit, q.y);
					}
				});
				p.rows = limit - p.y;
			});

			const section = page(number++);
			const grid = el('div', 'ntp-grid');
			grid.style.gridTemplateRows = `repeat(${g.rows}, ${ROW}px)`;
			placed.sort((a, b) => a.y - b.y || a.x - b.x).forEach(p => {
				const item = block(p.post, { w: p.w, lead: p.lead, banner: p.banner, full, chars: full ? 0 : 1600 });
				item.style.gridColumn = `${p.x * g.unit + 1} / span ${p.w * g.unit}`;
				item.style.gridRow = `${p.y + 1} / span ${p.rows}`;
				item.classList.toggle('ntp-left', p.x === 0);
				item.classList.toggle('ntp-top', p.y === 0);
				item.classList.toggle('ntp-right', p.x + p.w === g.lanes);
				if (p.cut) {
					item.classList.add('ntp-cut');
					item.dataset.more = L.rest;
				}
				grid.append(item);
			});
			section.append(grid);
			section.dataset.first = placed[0]?.post.id ?? '';
			out.push(section);
			flushSpecials(Math.max(...placed.map(p => p.order)));
		}
		flushSpecials(Infinity);
		return out;
	}

	// A long post set as its own section: fixed-height columns that run on from page to page.
	function sectionPages(post, g, number, { closable = false } = {}) {
		const columns = Math.max(1, Math.min(g.lanes, Math.floor((g.width + 40) / (SECTION_COLUMN + 40))));
		const spread = columns >= 4 && columns % 2 === 0;
		const probe = page(number);
		probe.classList.add('ntp-section');
		const head = sectionHead(post, false, closable);
		const clip = el('div', 'ntp-clip');
		const flow = el('div', 'ntp-flow');
		flow.style.columnCount = String(columns);
		if (post.cover) {
			flow.append(coverImage(post, 'ntp-flow-image'));
		}
		flow.append(...post.body.cloneNode(true).childNodes);
		clip.append(flow);
		probe.append(head, clip);
		track.append(probe);
		// Every page of the section keeps the first page's head height, so the columns line up.
		head.style.height = 'auto';
		const headHeight = Math.ceil(head.getBoundingClientRect().height);
		head.style.height = '';
		probe.style.setProperty('--ntp-head', headHeight + 'px');
		const gap = parseFloat(getComputedStyle(flow).columnGap) || 0;
		const width = clip.clientWidth;
		const columnWidth = (width - (columns - 1) * gap) / columns;
		const total = Math.round((flow.scrollWidth + gap) / (columnWidth + gap));
		probe.remove();

		const count = Math.max(1, Math.ceil(total / columns));
		const span = spread ? 2 : 1;
		const out = [];
		for (let i = 0; i < count; i++) {
			const section = page(number + i * span, span);
			section.classList.add('ntp-section');
			section.style.setProperty('--ntp-head', headHeight + 'px');
			section.classList.toggle('ntp-spread', spread);
			section.dataset.span = String(span);
			section.dataset.first = post.id;
			const pageClip = el('div', 'ntp-clip');
			const pageFlow = i === 0 ? flow : flow.cloneNode(true);
			pageFlow.style.transform = `translateX(${-i * (width + gap)}px)`;
			pageClip.append(pageFlow);
			section.append(sectionHead(post, i > 0, closable), pageClip);
			out.push(section);
		}
		return out;
	}

	function sectionHead(post, continued, closable) {
		const head = el('div', 'ntp-section-head');
		const top = el('div', 'ntp-section-top');
		top.append(sourceLine(post, continued ? `${L.special} · ${L.cont}` : L.special));
		if (closable) {
			const close = el('button', 'btn ntp-close', L.close);
			close.type = 'button';
			close.addEventListener('click', closeDetail);
			top.append(close);
		}
		head.append(top, titleLink(post, 'h2', 'ntp-section-title'));
		head.classList.toggle('ntp-continued', continued);
		return head;
	}

	function show(list, at) {
		pages = list;
		track.replaceChildren(...list);
		track.style.transition = 'none';
		go(at);
		track.getBoundingClientRect();
		track.style.transition = '';
	}

	function openDetail(id) {
		const post = cache.get(id);
		if (!post) {
			return;
		}
		/* global mark_read */
		if (post.unread && typeof mark_read === 'function') {
			mark_read(post.flux, true, false);
		}
		detail = { back: index, id };
		show(sectionPages(post, geometry, 1, { closable: true }), 0);
	}

	function closeDetail() {
		const back = detail?.back ?? 0;
		detail = null;
		show(mainPages, back);
	}

	// ---- Build ----
	function build() {
		if (!isActive()) {
			return;
		}
		if (!paper) {
			frame();
		}
		window.scrollTo(0, 0);
		sizePaper();
		const keep = (detail ? mainPages[detail.back] : pages[index])?.dataset.first;
		geometry = measureGeometry();
		// Styles or the toolbar not settled yet: measure again shortly.
		if (geometry.height < 160 && tries < 20) {
			tries++;
			setTimeout(build, 100);
			return;
		}
		tries = 0;
		const posts = [...stream.querySelectorAll(':scope > .flux')].map(readPost).filter(Boolean);
		mainPages = pack(posts, geometry, fullText());
		const at = keep ? Math.max(0, mainPages.findIndex(p => p.dataset.first === keep)) : 0;
		if (detail) {
			// The open section is set again at the new size, at the same point in the text.
			detail.back = at;
			const post = cache.get(detail.id);
			if (post) {
				const ratio = pages.length > 1 ? index / (pages.length - 1) : 0;
				const list = sectionPages(post, geometry, 1, { closable: true });
				show(list, Math.round(ratio * (list.length - 1)));
			}
			return;
		}
		show(mainPages, at);
	}

	let tries = 0;
	let timer = 0;
	const rebuildSoon = () => {
		clearTimeout(timer);
		timer = setTimeout(build, 180);
	};

	const start = () => {
		stream = document.getElementById('stream');
		if (!stream || !stream.classList.contains('normal') || !root.classList.contains('theme_Niltavi')) {
			return;
		}
		streamName = document.title.replace(/^\(\d+\)\s*/, '').replace(/\s*·\s*FreshRSS\s*$/, '').trim() || L.home;
		let was = isActive();
		new MutationObserver(() => {
			if (isActive() && !was) {
				rebuildSoon();
			}
			was = isActive();
		}).observe(root, { attributes: true, attributeFilter: ['class'] });
		new MutationObserver(records => {
			if (isActive() && records.some(r => [...r.addedNodes].some(n => n.classList?.contains('flux')))) {
				rebuildSoon();
			}
		}).observe(stream, { childList: true });
		let width = '';
		// Any change in the paper's size (window, sidebar) lays everything out again, an open section included.
		new ResizeObserver(() => {
			if (!isActive() || !paper) {
				return;
			}
			const now = `${viewport.clientWidth}x${viewport.clientHeight}`;
			if (now !== width) {
				width = now;
				rebuildSoon();
			}
		}).observe(document.getElementById('global') || document.body);
		if (isActive()) {
			build();
		}
	};

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', start, { once: true });
	} else {
		start();
	}
})();
