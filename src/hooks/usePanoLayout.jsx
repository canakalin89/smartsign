import { useCallback, useRef, useState } from 'react';
import { TEMPLATES } from '@/components/pano/layoutTemplates';
import { copyLayout, layoutSignature, planWidgetPlacement } from '@/lib/widgetPlacement';
import { LAYOUT_STORAGE_KEY, TEMPLATE_STORAGE_KEY, writeLayoutSnapshot } from '@/lib/panoLayoutStorage';
import { resolveStoredTemplateId } from '@/lib/templateLayout';
import { reportWarning } from '@/lib/logger';

function loadSnapshot(storage) {
  try {
    const saved = JSON.parse(storage.getItem(LAYOUT_STORAGE_KEY));
    const storedTemplateId = storage.getItem(TEMPLATE_STORAGE_KEY);
    const hasSavedLayout = Array.isArray(saved);
    const layout = hasSavedLayout
      ? saved.map(({ minW, minH, ...item }) => item)
      : copyLayout(TEMPLATES[0].layout);
    return {
      layout,
      templateId: hasSavedLayout
        ? resolveStoredTemplateId(layout, storedTemplateId, TEMPLATES)
        : TEMPLATES[0].id,
    };
  } catch (error) {
    reportWarning('[display] kayıtlı pano düzeni okunamadı', error);
    return { layout: copyLayout(TEMPLATES[0].layout), templateId: TEMPLATES[0].id };
  }
}

export function usePanoLayout(storage = window.localStorage) {
  const [snapshot, setSnapshot] = useState(() => loadSnapshot(storage));
  const current = useRef(snapshot);
  const [undo, setUndo] = useState(null);
  const [pending, setPending] = useState(null);
  const [notice, setNotice] = useState('');

  const commit = useCallback((next, undoable = false) => {
    const before = current.current;
    try {
      writeLayoutSnapshot(storage, next);
    } catch (error) {
      reportWarning('[display] yerleşim kaydedilemedi', error);
      setNotice('Yerleşim kaydedilemedi; mevcut düzen değiştirilmedi. Cihaz depolamasını kontrol edin.');
      return false;
    }
    current.current = next;
    setSnapshot(next);
    setUndo(undoable ? { layout: copyLayout(before.layout), templateId: before.templateId } : null);
    return true;
  }, [storage]);

  const handleLayoutChange = useCallback((nextLayout) => {
    // Grid'in eklediği teknik alanlar geri alma kaydını geçersiz kılmaz.
    if (layoutSignature(nextLayout) === layoutSignature(current.current.layout)) return;
    if (commit({ layout: copyLayout(nextLayout), templateId: 'custom' })) setNotice('');
  }, [commit]);

  const applyTemplate = useCallback(template => {
    if (commit({ layout: copyLayout(template.layout), templateId: template.id }, true)) {
      setPending(null);
      setNotice(`${template.label} şablonu uygulandı. Önceki düzeni geri alabilirsiniz.`);
    }
  }, [commit]);

  const removeWidget = useCallback(key => {
    const nextLayout = current.current.layout.filter(item => item.i !== key);
    if (nextLayout.length === current.current.layout.length) return false;
    const saved = commit({ layout: nextLayout, templateId: 'custom' });
    if (saved) setNotice('');
    return saved;
  }, [commit]);

  const addWidget = useCallback(key => {
    const before = current.current;
    const plan = planWidgetPlacement(before.layout, key);
    setNotice('');
    if (plan.ok) {
      if (commit({ layout: plan.layout, templateId: 'custom' }, true)) setNotice('Widget boş alana eklendi. Diğer kutular değiştirilmedi.');
    } else if (plan.code === 'full') {
      setPending({ key, signature: layoutSignature(before.layout) });
    } else setNotice(plan.reason);
  }, [commit]);

  const confirmPlacement = useCallback((mode, targetKey) => {
    if (!pending) return false;
    const before = current.current;
    if (pending.signature !== layoutSignature(before.layout)) {
      setNotice('Pano düzeni değişti. Widget eklemeyi yeniden başlatın.');
      setPending(null);
      return false;
    }
    const plan = planWidgetPlacement(before.layout, pending.key, mode, targetKey);
    if (!plan.ok) { setNotice(plan.reason); return false; }
    if (!commit({ layout: plan.layout, templateId: 'custom' }, true)) return false;
    setPending(null);
    setNotice(mode === 'replace' ? 'Widget değiştirildi. Önceki widget’ın içeriği korunuyor.' : 'Seçilen kutu paylaşıldı. Diğer kutular değiştirilmedi.');
    return true;
  }, [commit, pending]);

  const undoLastChange = useCallback(() => {
    if (!undo || !commit(undo)) return;
    setPending(null);
    setNotice('Önceki pano düzeni geri yüklendi.');
  }, [commit, undo]);

  return {
    layout: snapshot.layout, activeTemplateId: snapshot.templateId, pending, notice,
    canUndo: Boolean(undo), addWidget, confirmPlacement, undoLastChange,
    handleLayoutChange, applyTemplate, removeWidget,
    cancelPlacement: () => { setPending(null); setNotice(''); },
    dismissNotice: () => setNotice(''),
  };
}
