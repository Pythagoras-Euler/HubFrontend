// @vitest-environment jsdom
import { expect, it, vi } from 'vitest';
import { renderGallery } from '../../public/fleet/gallery.js';

it('home shows only pins; public album shows selected images with safe descriptions', () => {
    const target = document.createElement('div');
    const lightbox = document.createElement('dialog');
    lightbox.innerHTML = '<img><p></p>';
    lightbox.showModal = vi.fn();
    const images = [
        { url: '/api/image/1', description: 'Pinned', pinned: true, visible: true, favorites: 7 },
        { url: '/api/image/2', description: '<script>bad</script>', visible: true },
        { url: '/api/image/3', description: 'Hidden', visible: false },
    ];
    renderGallery(target, images, lightbox, true);
    expect(target.querySelectorAll('img')).toHaveLength(1);
    expect(target.textContent).toContain('· 7');
    renderGallery(target, images, lightbox);
    expect(target.querySelectorAll('img')).toHaveLength(2);
    expect(target.querySelector('script')).toBeNull();
    target.querySelectorAll('button')[1].click();
    expect(lightbox.querySelector('p').textContent).toBe('<script>bad</script>');
    expect(lightbox.showModal).toHaveBeenCalledOnce();
});
