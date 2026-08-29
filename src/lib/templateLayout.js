import { layoutSignature } from './widgetPlacement.js';

export function resolveStoredTemplateId(layout, storedTemplateId, templates) {
  if (!Array.isArray(layout)) return templates[0]?.id || 'custom';

  const storedTemplate = templates.find(template => template.id === storedTemplateId);
  if (!storedTemplate) return 'custom';

  return layoutSignature(layout) === layoutSignature(storedTemplate.layout)
    ? storedTemplate.id
    : 'custom';
}
