import { useCallback, useEffect, useRef, useState } from 'react';
import { IS_LAN, getLanLayout, getLanRole, saveLanLayout, subscribeLan } from '@/lib/lanClient';
import { TEMPLATES } from '@/components/pano/layoutTemplates';
import { copyLayout, layoutSignature, planWidgetPlacement } from '@/lib/widgetPlacement';
import { LAYOUT_STORAGE_KEY, TEMPLATE_STORAGE_KEY, writeLayoutSnapshot } from '@/lib/panoLayoutStorage';
import { resolveStoredTemplateId } from '@/lib/templateLayout';
import { reportWarning } from '@/lib/logger';

function loadSnapshot(storage) {
  try {
    const saved = IS_LAN ? getLanLayout().layout : JSON.parse(storage.getItem(LAYOUT_STORAGE_KEY));
    const storedTemplateId = IS_LAN ? getLanLayout().templateId : storage.getItem(TEMPLATE_STORAGE_KEY);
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
  const [isSaving, setIsSaving] = useState(false);
  const saving = useRef(false);
  useEffect(() => {
    if (!IS_LAN) return;
    return subscribeLan(changed => {
      if (!changed.includes('layout') || saving.current) return;
      const next = loadSnapshot(storage);
      current.current = next; setSnapshot(next); setUndo(null); setPending(null);
    });
  }, [storage]);

  const commit = useCallback(async (next, undoable = false) => {
    const before = current.current;
    if (IS_LAN && (getLanRole() !== 'admin' || saving.current)) return false;
    saving.current = true;
    if (IS_LAN) setIsSaving(true);
    try {
      if (IS_LAN) await saveLanLayout(next);
      else writeLayoutSnapshot(storage, next);
    } catch (error) {
      reportWarning('[display] yerleşim kaydedilemedi', error);
      setNotice(IS_LAN ? `Yerleşim kaydedilmedi: ${error.message}` : 'Yerleşim kaydedilemedi; mevcut düzen değiştirilmedi. Cihaz depolamasını kontrol edin.');
      return false;
    } finally { saving.current = false; if (IS_LAN) setIsSaving(false); }
    current.current = next;
    setSnapshot(next);
    setUndo(undoable ? { layout: copyLayout(before.layout), templateId: before.templateId } : null);
    return true;
  }, [storage]);

  const handleLayoutChange = useCallback(async (nextLayout) => {
    // Grid'in eklediği teknik alanlar geri alma kaydını geçersiz kılmaz.
    if (layoutSignature(nextLayout) === layoutSignature(current.current.layout)) return;
    if (await commit({ layout: copyLayout(nextLayout), templateId: 'custom' })) setNotice('');
  }, [commit]);

  const applyTemplate = useCallback(async template => {
    if (await commit({ layout: copyLayout(template.layout), templateId: template.id }, true)) {
      setPending(null);
      setNotice(`${template.label} şablonu uygulandı. Önceki düzeni geri alabilirsiniz.`);
    }
  }, [commit]);

  const removeWidget = useCallback(async key => {
    const nextLayout = current.current.layout.filter(item => item.i !== key);
    if (nextLayout.length === current.current.layout.length) return false;
    const saved = await commit({ layout: nextLayout, templateId: 'custom' });
    if (saved) setNotice('');
    return saved;
  }, [commit]);

  const addWidget = useCallback(async key => {
    const before = current.current;
    const plan = planWidgetPlacement(before.layout, key);
    setNotice('');
    if (plan.ok) {
      if (await commit({ layout: plan.layout, templateId: 'custom' }, true)) setNotice('Widget boş alana eklendi. Diğer kutular değiştirilmedi.');
    } else if (plan.code === 'full') {
      setPending({ key, signature: layoutSignature(before.layout) });
    } else setNotice(plan.reason);
  }, [commit]);

  const confirmPlacement = useCallback(async (mode, targetKey) => {
    if (!pending) return false;
    const before = current.current;
    if (pending.signature !== layoutSignature(before.layout)) {
      setNotice('Pano düzeni değişti. Widget eklemeyi yeniden başlatın.');
      setPending(null);
      return false;
    }
    const plan = planWidgetPlacement(before.layout, pending.key, mode, targetKey);
    if (!plan.ok) { setNotice(plan.reason); return false; }
    if (!await commit({ layout: plan.layout, templateId: 'custom' }, true)) return false;
    setPending(null);
    setNotice(mode === 'replace' ? 'Widget değiştirildi. Önceki widget’ın içeriği korunuyor.' : 'Seçilen kutu paylaşıldı. Diğer kutular değiştirilmedi.');
    return true;
  }, [commit, pending]);

  const undoLastChange = useCallback(async () => {
    if (!undo || !await commit(undo)) return;
    setPending(null);
    setNotice('Önceki pano düzeni geri yüklendi.');
  }, [commit, undo]);

  return {
    layout: snapshot.layout, activeTemplateId: snapshot.templateId, pending, notice, isSaving,
    canUndo: Boolean(undo), addWidget, confirmPlacement, undoLastChange,
    handleLayoutChange, applyTemplate, removeWidget,
    cancelPlacement: () => { setPending(null); setNotice(''); },
    dismissNotice: () => setNotice(''),
  };
}
