/** iOS can pan the visual viewport as well as shrink it when the keyboard opens. */
export function trackViewport(view: HTMLElement, viewport: VisualViewport): () => void {
	const update = () => {
		const bounds = view.getBoundingClientRect();
		const top = Math.max(bounds.top, viewport.offsetTop);
		const bottom = Math.min(bounds.bottom, viewport.offsetTop + viewport.height);
		if (bottom <= top) return;

		// Obsidian may already have resized the leaf. Only exclude the overlap.
		view.setCssProps({
			'--passovik-top': `${top - bounds.top}px`,
			'--passovik-height': `${bottom - top}px`,
		});

		const field = view.ownerDocument.activeElement;
		if (!field || !view.contains(field) || !field.matches('input, textarea, select')) return;
		const pane = field.closest<HTMLElement>('.passovik-pane, .passovik-lock');
		if (!pane) return;

		// Scroll only the form, leaving the workspace and search bar in place.
		const area = pane.getBoundingClientRect();
		const rect = field.getBoundingClientRect();
		const gap = 8;
		if (rect.top < area.top + gap || rect.height + 2 * gap > area.height) {
			pane.scrollTop += rect.top - area.top - gap;
		} else if (rect.bottom > area.bottom - gap) {
			pane.scrollTop += rect.bottom - area.bottom + gap;
		}
	};
	const observer = new ResizeObserver(update);
	observer.observe(view);
	viewport.addEventListener('resize', update);
	viewport.addEventListener('scroll', update);
	view.addEventListener('focusin', update);
	update();
	return () => {
		observer.disconnect();
		viewport.removeEventListener('resize', update);
		viewport.removeEventListener('scroll', update);
		view.removeEventListener('focusin', update);
		view.setCssProps({ '--passovik-top': '', '--passovik-height': '' });
	};
}
