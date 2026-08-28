export const LAYOUT_STORAGE_KEY = 'pano_grid_layout_v8';
export const TEMPLATE_STORAGE_KEY = 'pano_active_template';

// Eski yedeklerle aynı anahtarlar korunur. İkinci yazım başarısızsa ilkini geri al.
export function writeLayoutSnapshot(storage, snapshot) {
  const beforeLayout = storage.getItem(LAYOUT_STORAGE_KEY);
  const beforeTemplate = storage.getItem(TEMPLATE_STORAGE_KEY);
  try {
    storage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(snapshot.layout));
    storage.setItem(TEMPLATE_STORAGE_KEY, snapshot.templateId);
  } catch (error) {
    try {
      if (beforeLayout === null) storage.removeItem(LAYOUT_STORAGE_KEY);
      else storage.setItem(LAYOUT_STORAGE_KEY, beforeLayout);
      if (beforeTemplate === null) storage.removeItem(TEMPLATE_STORAGE_KEY);
      else storage.setItem(TEMPLATE_STORAGE_KEY, beforeTemplate);
    } catch { /* Depolama erişimi tamamen kesilmişse özgün hata korunur. */ }
    throw error;
  }
}
