import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AddWidgetPanel } from '../src/pages/Display.jsx';
import DraggableGrid, { WIDGET_LABELS } from '../src/components/pano/DraggableGrid.jsx';
import WidgetPlacementDialog from '../src/components/pano/WidgetPlacementDialog.jsx';
import { TEMPLATES } from '../src/components/pano/layoutTemplates.js';
import { usePanoLayout } from '../src/hooks/usePanoLayout.jsx';
import { LAYOUT_STORAGE_KEY, TEMPLATE_STORAGE_KEY } from '../src/lib/panoLayoutStorage.js';
import { Button } from '../src/components/ui/button.jsx';
import '../src/index.css';

// Gerçek üretim hook'u/panelleri; okul verisine ve localStorage'a dokunmayan depolama.
const values = new Map([[LAYOUT_STORAGE_KEY, JSON.stringify(TEMPLATES[0].layout)], [TEMPLATE_STORAGE_KEY, TEMPLATES[0].id]]);
let writes = 0;
let failWrites = false;
const storage = {
  getItem: key => values.get(key) ?? null,
  setItem(key, value) { if (failWrites) throw new Error('Test depolama hatası'); writes += 1; values.set(key, value); },
  removeItem(key) { if (failWrites) throw new Error('Test depolama hatası'); writes += 1; values.delete(key); },
};
const modules = [{ id: 'demo', title: 'Örnek Modül', html: '<p>Deneme içeriği korunur.</p>' }];
const videos = [{ id: 'demo', title: 'Örnek Video', is_active: true }];
const getLabel = key => key === 'custom_demo' ? 'Örnek Modül' : key === 'youtube_demo' ? 'Örnek Video' : WIDGET_LABELS[key] || key;
const originalFetch = window.fetch;
window.fetch = (input, options) => input === '/api/trt-egitim-news'
  ? Promise.resolve(new Response('<rss version="2.0"><channel></channel></rss>', { headers: { 'Content-Type': 'application/xml' } }))
  : originalFetch(input, options);

function PlacementTest() {
  const pano = usePanoLayout(storage);
  const [showAdd, setShowAdd] = useState(false);
  const [failure, setFailure] = useState(false);
  const state = { layout: pano.layout, templateId: pano.activeTemplateId, writes,
    persisted: JSON.parse(storage.getItem(LAYOUT_STORAGE_KEY)), savedTemplate: storage.getItem(TEMPLATE_STORAGE_KEY),
    canUndo: pano.canUndo, pending: Boolean(pano.pending), notice: pano.notice };
  return (
    <main style={{ padding: 20, minHeight: '100vh', background: '#e8eaf0' }}>
      <h1 style={{ fontSize: 24, fontWeight: 800 }}>Widget ekleme akışı testi</h1>
      <p>Yalnızca bellek üzerinde çalışır. Yerel okul kayıtları okunmaz veya değiştirilmez.</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, margin: '14px 0' }}>
        <Button onClick={() => setShowAdd(true)}>Widget Ekle</Button>
        <Button variant="outline" onClick={() => pano.applyTemplate(TEMPLATES[0])}>Dolu panoyu yükle</Button>
        <Button variant="outline" onClick={() => pano.applyTemplate({ id: 'custom', layout: [{ i: 'slideshow', x: 0, y: 0, w: 12, h: 20 }] })}>Sağ yarısı boş panoyu yükle</Button>
        <Button variant="outline" disabled={!pano.canUndo} onClick={pano.undoLastChange}>Son değişikliği geri al</Button>
        <Button variant="outline" onClick={() => { failWrites = !failure; setFailure(!failure); }}>Depolama hatası: {failure ? 'açık' : 'kapalı'}</Button>
      </div>
      {pano.notice && <p role="status">{pano.notice}</p>}
      <div style={{ height: 480 }}>
        <DraggableGrid editMode layout={pano.layout} onLayoutChange={pano.handleLayoutChange} onRemoveWidget={pano.removeWidget}
          customModules={modules} videos={videos} slides={[]} announcements={[]} birthdays={[]} dutyStaff={[]} settings={{}} />
      </div>
      <pre aria-label="Test durumu" style={{ padding: 12, background: 'white', marginTop: 14, maxHeight: 200, overflow: 'auto' }}>{JSON.stringify(state, null, 2)}</pre>
      {showAdd && <AddWidgetPanel currentKeys={pano.layout.map(item => item.i)} customModules={modules} videos={videos}
        onAdd={pano.addWidget} onClose={() => setShowAdd(false)} />}
      {pano.pending && <WidgetPlacementDialog key={pano.pending.key} layout={pano.layout} widgetKey={pano.pending.key}
        getLabel={getLabel} onConfirm={pano.confirmPlacement} onCancel={pano.cancelPlacement} error={pano.notice} />}
    </main>
  );
}

const root = createRoot(document.getElementById('root'));
root.render(<React.StrictMode><PlacementTest /></React.StrictMode>);
if (import.meta.hot) import.meta.hot.dispose(() => { root.unmount(); window.fetch = originalFetch; });
