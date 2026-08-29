import React, { useCallback, useState, useRef, useEffect } from 'react';
import { panoApi } from '@/api/localClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Trash2, Plus, Grid3x3, Bold, Italic, Underline, Link, List, MonitorPlay, Frame, Heading1, Heading2, Unlink, Save } from 'lucide-react';
import { toast } from 'sonner';
import { reportError } from '@/lib/logger';
import { useUnsavedChanges } from '@/hooks/useUnsavedChanges.jsx';

// Güvenli URL doğrulayıcı: javascript:, data:, vbscript: gibi şemalara izin verme.
// Sadece http(s) ve relative URL'lere izin verir; aksi halde null döner.
function safeUrl(raw) {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed, window.location.origin);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

// Iframe genişlik/yükseklik: sadece sayı veya yüzde ifadesine izin ver.
function safeDimension(raw, fallback) {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (/^\d+(\.\d+)?%?$/.test(trimmed)) return trimmed;
  return fallback;
}

function escapeAttr(str) {
  return String(str).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function detectYouTubeType(url) {
  if (!url) return { type: 'unknown', id: null };
  if (url.includes('youtube.com/live/')) {
    const match = url.match(/youtube\.com\/live\/([^?&]+)/);
    return { type: 'live', id: match?.[1] || null };
  }
  if (url.includes('list=')) {
    const listMatch = url.match(/[?&]list=([^&]+)/);
    const videoMatch = url.match(/[?&]v=([^&]+)/);
    return { type: 'playlist', id: listMatch?.[1] || null, videoId: videoMatch?.[1] || null };
  }
  const videoPatterns = [
    /youtube\.com\/watch\?v=([^&]+)/,
    /youtu\.be\/([^?]+)/,
    /youtube\.com\/embed\/([^?]+)/,
  ];
  for (const pattern of videoPatterns) {
    const match = url.match(pattern);
    if (match) return { type: 'video', id: match[1] };
  }
  return { type: 'unknown', id: null };
}

function getYouTubeEmbedUrl(url, opts = {}) {
  const { type, id, videoId } = detectYouTubeType(url);
  const autoplay = opts.autoplay !== false ? 1 : 0;
  const mute = opts.mute !== false ? 1 : 0;
  const loop = opts.loop !== false ? 1 : 0;

  if (!id || type === 'unknown') return '';

  const params = new URLSearchParams({
    autoplay: String(autoplay),
    mute: String(mute),
    modestbranding: '1',
    rel: '0',
    fs: '1',
  });

  if (type === 'playlist') {
    params.set('list', id);
    params.set('loop', String(loop));
    if (videoId) {
      return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
    }
    return `https://www.youtube.com/embed/videoseries?${params.toString()}`;
  } else if (type === 'live') {
    return `https://www.youtube.com/embed/${id}?${params.toString()}`;
  } else {
    params.set('loop', String(loop));
    params.set('playlist', id);
    return `https://www.youtube.com/embed/${id}?${params.toString()}`;
  }
}

function HtmlEditor({ value, onChange }) {
  const editorRef = useRef(null);
  const initialValueRef = useRef(value);
  const isInternalChangeRef = useRef(false);
  const [showYtDialog, setShowYtDialog] = useState(false);
  const [showIframeDialog, setShowIframeDialog] = useState(false);
  const [ytUrl, setYtUrl] = useState('');
  const [ytAutoplay, setYtAutoplay] = useState(true);
  const [ytMute, setYtMute] = useState(true);
  const [ytLoop, setYtLoop] = useState(true);
  const [iframeUrl, setIframeUrl] = useState('');
  const [iframeWidth, setIframeWidth] = useState('100%');
  const [iframeHeight, setIframeHeight] = useState('300');

  // İlk render'da contentEditable'ı başlat
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML === '') {
      editorRef.current.innerHTML = initialValueRef.current || '';
    }
    // Başlangıç içeriği yalnızca ilk mount'ta DOM'a yazılmalı; sonraki güncellemeler alttaki effect'te yönetiliyor.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Dışarıdan gelen değişiklik (örn. yedek geri yükleme) — yalnızca bizim
  // tetiklemediğimiz değişimlerde DOM'u güncelle; aksi halde her tuş vuruşunda
  // cursor sıçrar.
  useEffect(() => {
    if (!editorRef.current) return;
    if (isInternalChangeRef.current) {
      isInternalChangeRef.current = false;
      return;
    }
    if (editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || '';
    }
  }, [value]);

  const exec = (command, val = null) => {
    if (editorRef.current) {
      editorRef.current.focus();
    }
    document.execCommand(command, false, val);
    if (editorRef.current) {
      isInternalChangeRef.current = true;
      onChange(editorRef.current.innerHTML);
    }
  };

  const handleInput = () => {
    if (editorRef.current) {
      isInternalChangeRef.current = true;
      onChange(editorRef.current.innerHTML);
    }
  };

  const insertHtmlAtCursor = (html) => {
    const editor = editorRef.current;
    if (!editor) return;

    editor.focus();

    const selection = window.getSelection();
    let range;

    if (selection.rangeCount > 0) {
      range = selection.getRangeAt(0);
      // Eğer selection editör dışındaysa sonuna ekle
      if (!editor.contains(range.commonAncestorContainer)) {
        range = document.createRange();
        range.selectNodeContents(editor);
        range.collapse(false);
      }
    } else {
      range = document.createRange();
      range.selectNodeContents(editor);
      range.collapse(false);
    }

    range.deleteContents();
    const fragment = range.createContextualFragment(html);
    range.insertNode(fragment);
    range.collapse(false);
    selection.removeAllRanges();
    selection.addRange(range);

    // Değişikliği state'e yansıt
    handleInput();
  };

  const insertYouTube = () => {
    if (!ytUrl.trim()) {
      toast.error('YouTube URL giriniz');
      return;
    }
    const embedUrl = getYouTubeEmbedUrl(ytUrl, { autoplay: ytAutoplay, mute: ytMute, loop: ytLoop });
    const safeEmbed = safeUrl(embedUrl);
    if (!safeEmbed) {
      toast.error('Geçersiz YouTube URL');
      return;
    }
    const html = `<div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;margin:8px 0;"><iframe src="${escapeAttr(safeEmbed)}" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen loading="lazy" sandbox="allow-scripts allow-same-origin allow-popups allow-presentation"></iframe></div>`;
    insertHtmlAtCursor(html);
    setShowYtDialog(false);
    setYtUrl('');
    toast.success('YouTube videosu eklendi');
  };

  const insertIframe = () => {
    const safe = safeUrl(iframeUrl);
    if (!safe) {
      toast.error('Geçersiz URL — yalnızca http(s) adresleri eklenebilir');
      return;
    }
    const w = safeDimension(iframeWidth, '100%');
    const h = safeDimension(iframeHeight, '300');
    const html = `<iframe src="${escapeAttr(safe)}" width="${escapeAttr(w)}" height="${escapeAttr(h)}" frameborder="0" style="border:0;margin:8px 0;max-width:100%;" loading="lazy" sandbox="allow-scripts allow-same-origin allow-popups allow-forms"></iframe>`;
    insertHtmlAtCursor(html);
    setShowIframeDialog(false);
    setIframeUrl('');
    toast.success('iframe eklendi');
  };

  const toolbarBtn = (icon, label, onClick, active = false) => (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`p-1.5 rounded-md transition-colors ${active ? 'bg-blue-100 text-blue-700' : 'hover:bg-slate-100 text-slate-600'}`}
    >
      {icon}
    </button>
  );

  return (
    <div className="border rounded-lg overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 px-2 py-1.5 bg-slate-50 border-b">
        {toolbarBtn(<Bold className="w-4 h-4" />, 'Kalın', () => exec('bold'))}
        {toolbarBtn(<Italic className="w-4 h-4" />, 'İtalik', () => exec('italic'))}
        {toolbarBtn(<Underline className="w-4 h-4" />, 'Altı Çizili', () => exec('underline'))}
        <div className="w-px h-5 bg-slate-200 mx-1" />
        {toolbarBtn(<Heading1 className="w-4 h-4" />, 'Başlık 1', () => exec('formatBlock', 'H1'))}
        {toolbarBtn(<Heading2 className="w-4 h-4" />, 'Başlık 2', () => exec('formatBlock', 'H2'))}
        <div className="w-px h-5 bg-slate-200 mx-1" />
        {toolbarBtn(<Link className="w-4 h-4" />, 'Link Ekle', () => {
          const url = prompt('Link URL:');
          if (!url) return;
          const safe = safeUrl(url);
          if (!safe) {
            toast.error('Geçersiz link — yalnızca http(s) adresleri kabul edilir');
            return;
          }
          exec('createLink', safe);
        })}
        {toolbarBtn(<Unlink className="w-4 h-4" />, 'Link Kaldır', () => exec('unlink'))}
        {toolbarBtn(<List className="w-4 h-4" />, 'Liste', () => exec('insertUnorderedList'))}
        <div className="w-px h-5 bg-slate-200 mx-1" />
        {toolbarBtn(<MonitorPlay className="w-4 h-4" />, 'YouTube Ekle', () => setShowYtDialog(true))}
        {toolbarBtn(<Frame className="w-4 h-4" />, 'iframe Ekle', () => setShowIframeDialog(true))}
      </div>

      {/* Editor */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={handleInput}
        className="min-h-[200px] max-h-[400px] overflow-auto p-3 text-sm outline-none prose prose-sm max-w-none"
        style={{ minHeight: 200 }}
      />

      {/* YouTube Dialog */}
      <Dialog open={showYtDialog} onOpenChange={setShowYtDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>YouTube Videosu Ekle</DialogTitle>
            <DialogDescription>Video, canlı yayın veya playlist linki giriniz</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">YouTube URL</label>
              <Input
                placeholder="https://www.youtube.com/watch?v=..."
                value={ytUrl}
                onChange={(e) => setYtUrl(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Switch checked={ytAutoplay} onCheckedChange={setYtAutoplay} />
                <label className="text-xs font-medium text-slate-600">Otomatik Oynat</label>
              </div>
              <div className="flex items-center gap-2">
                <Switch checked={ytMute} onCheckedChange={setYtMute} />
                <label className="text-xs font-medium text-slate-600">Sessiz</label>
              </div>
              <div className="flex items-center gap-2">
                <Switch checked={ytLoop} onCheckedChange={setYtLoop} />
                <label className="text-xs font-medium text-slate-600">Tekrar</label>
              </div>
            </div>
            <Button onClick={insertYouTube} className="w-full">Ekle</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* iframe Dialog */}
      <Dialog open={showIframeDialog} onOpenChange={setShowIframeDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>iframe Ekle</DialogTitle>
            <DialogDescription>Harici sayfa veya uygulama gömmek için URL giriniz</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">URL</label>
              <Input
                placeholder="https://..."
                value={iframeUrl}
                onChange={(e) => setIframeUrl(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-sm font-medium">Genişlik</label>
                <Input value={iframeWidth} onChange={(e) => setIframeWidth(e.target.value)} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Yükseklik</label>
                <Input value={iframeHeight} onChange={(e) => setIframeHeight(e.target.value)} />
              </div>
            </div>
            <Button onClick={insertIframe} className="w-full">Ekle</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function CustomModuleCard({ module, onSave, onToggle, onDelete, onDirtyChange }) {
  const [expanded, setExpanded] = useState(false);
  const [draft, setDraft] = useState({
    title: module.title || '',
    html: module.html || '',
    bg_color: module.bg_color || '#ffffff',
    text_color: module.text_color || '#1e293b',
    padding: module.padding ?? 16,
  });

  useEffect(() => {
    setDraft({
      title: module.title || '',
      html: module.html || '',
      bg_color: module.bg_color || '#ffffff',
      text_color: module.text_color || '#1e293b',
      padding: module.padding ?? 16,
    });
  }, [module.id, module.title, module.html, module.bg_color, module.text_color, module.padding]);

  const savedDraft = {
    title: module.title || '',
    html: module.html || '',
    bg_color: module.bg_color || '#ffffff',
    text_color: module.text_color || '#1e293b',
    padding: module.padding ?? 16,
  };
  const dirty = JSON.stringify(draft) !== JSON.stringify(savedDraft);
  useEffect(() => {
    onDirtyChange(module.id, dirty);
    return () => onDirtyChange(module.id, false);
  }, [dirty, module.id, onDirtyChange]);

  return (
    <Card className="overflow-hidden">
      <CardContent className="space-y-4 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <Input value={draft.title} onChange={event => setDraft(previous => ({ ...previous, title: event.target.value }))} aria-label="Özel modül başlığı" placeholder="Modül başlığı" className="min-w-[180px] flex-1 text-sm font-semibold" />
          <div className="flex items-center gap-2">
            <Switch aria-label="Özel modülü panoda kullan" checked={module.is_widget !== false} onCheckedChange={value => onToggle(module.id, value)} />
            <span className="flex items-center gap-1 text-xs font-medium text-slate-600"><Grid3x3 className="h-3 w-3" /> Pano</span>
          </div>
          <Button variant={dirty ? 'default' : 'outline'} disabled={!dirty} onClick={() => onSave(module.id, draft)}><Save className="mr-2 h-4 w-4" /> Kaydet</Button>
          <Button variant="destructive" size="icon" aria-label="Özel modülü sil" onClick={() => onDelete(module)}><Trash2 className="h-4 w-4" /></Button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-500" htmlFor={`module-bg-${module.id}`}>Arka Plan</label>
            <div className="flex items-center gap-2">
              <input id={`module-bg-${module.id}`} type="color" value={draft.bg_color} onChange={event => setDraft(previous => ({ ...previous, bg_color: event.target.value }))} className="h-8 w-8 cursor-pointer rounded border p-0" />
              <span className="text-xs text-slate-400">{draft.bg_color}</span>
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-500" htmlFor={`module-text-${module.id}`}>Yazı Rengi</label>
            <div className="flex items-center gap-2">
              <input id={`module-text-${module.id}`} type="color" value={draft.text_color} onChange={event => setDraft(previous => ({ ...previous, text_color: event.target.value }))} className="h-8 w-8 cursor-pointer rounded border p-0" />
              <span className="text-xs text-slate-400">{draft.text_color}</span>
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-500" htmlFor={`module-padding-${module.id}`}>İç Boşluk (px)</label>
            <Input id={`module-padding-${module.id}`} type="number" min={0} max={64} value={draft.padding} onChange={event => setDraft(previous => ({ ...previous, padding: Math.min(64, Math.max(0, Number(event.target.value) || 0)) }))} className="h-8 text-sm" />
          </div>
        </div>

        <Button variant="outline" size="sm" onClick={() => setExpanded(value => !value)} className="w-full">{expanded ? 'Editörü Kapat' : 'İçerik Editörünü Aç'}</Button>
        {expanded ? <div className="pt-2"><HtmlEditor value={draft.html} onChange={html => setDraft(previous => ({ ...previous, html }))} /></div> : null}
      </CardContent>
    </Card>
  );
}

export default function CustomModuleSettings() {
  const queryClient = useQueryClient();
  const [dirtyIds, setDirtyIds] = useState([]);
  const handleDirtyChange = useCallback((id, dirty) => {
    setDirtyIds(previous => {
      const next = new Set(previous);
      if (dirty) next.add(id); else next.delete(id);
      return [...next];
    });
  }, []);
  useUnsavedChanges(dirtyIds.length > 0);

  const { data: modules = [] } = useQuery({
    queryKey: ['customModules'],
    queryFn: () => panoApi.entities.CustomModule.list('order'),
    initialData: () => panoApi.entities.CustomModule.listSync('order'),
  });

  const onMutationError = (err) => {
    reportError('[custom-module-settings] işlem başarısız', err);
    toast.error('İşlem başarısız');
  };

  const createMutation = useMutation({
    mutationFn: (data) => panoApi.entities.CustomModule.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customModules'] });
      toast.success('Modül eklendi');
    },
    onError: onMutationError,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => panoApi.entities.CustomModule.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['customModules'] }),
    onError: onMutationError,
  });

  const restoreMutation = useMutation({
    mutationFn: async (module) => {
      const current = await panoApi.entities.CustomModule.list('order');
      await panoApi.entities.CustomModule.replaceAll([...current, module].sort((a, b) => (a.order || 0) - (b.order || 0)));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customModules'] });
      toast.success('Modül geri getirildi');
    },
    onError: onMutationError,
  });

  const deleteMutation = useMutation({
    mutationFn: (module) => panoApi.entities.CustomModule.delete(module.id),
    onSuccess: (_, module) => {
      queryClient.invalidateQueries({ queryKey: ['customModules'] });
      toast.success('Modül silindi', { action: { label: 'Geri Al', onClick: () => restoreMutation.mutate(module) } });
    },
    onError: onMutationError,
  });

  const handleAdd = () => {
    createMutation.mutate({
      title: `Yeni Modül ${modules.length + 1}`,
      html: '<p>İçerik buraya...</p>',
      order: modules.length,
      is_widget: false,
      bg_color: '#ffffff',
      text_color: '#1e293b',
      padding: 16,
    });
  };

  const handleSave = (id, draft) => {
    const title = draft.title.trim();
    if (!title) {
      toast.error('Modül başlığı boş bırakılamaz');
      return;
    }
    updateMutation.mutate({ id, data: { ...draft, title } }, {
      onSuccess: () => toast.success('Modül değişiklikleri kaydedildi'),
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-heading font-bold">Özel Modüller</h2>
        <p className="text-sm text-muted-foreground mt-1">HTML editörü ile özelleştirilebilir modüller oluşturun</p>
      </div>

      <Button onClick={handleAdd} className="w-full">
        <Plus className="w-4 h-4 mr-2" /> Yeni Modül Ekle
      </Button>

      <div className="grid gap-3">
        {modules.map((module) => (
          <CustomModuleCard
            key={module.id}
            module={module}
            onSave={handleSave}
            onToggle={(id, value) => updateMutation.mutate({ id, data: { is_widget: value } })}
            onDelete={moduleToDelete => deleteMutation.mutate(moduleToDelete)}
            onDirtyChange={handleDirtyChange}
          />
        ))}
        {modules.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <p className="text-sm">Henüz özel modül oluşturulmadı</p>
          </div>
        )}
      </div>
    </div>
  );
}
