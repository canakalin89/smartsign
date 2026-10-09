from pathlib import Path
from xml.sax.saxutils import escape
import math

from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor, toColor
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
from pypdf import PdfReader


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'output' / 'pdf' / 'PikselPano_Okul_Agi_Gorselli_Kurulum_Kilavuzu.pdf'
OUT.parent.mkdir(parents=True, exist_ok=True)
ASSETS = ROOT / 'public' / 'branding'
for name, file in [('UI', 'segoeui.ttf'), ('UI-Bold', 'segoeuib.ttf'),
                   ('UI-Italic', 'segoeuii.ttf'), ('Code', 'consola.ttf')]:
    pdfmetrics.registerFont(TTFont(name, str(Path('C:/Windows/Fonts') / file)))
pdfmetrics.registerFontFamily('UI', normal='UI', bold='UI-Bold', italic='UI-Italic')

W, H = A4
M = 36
CW = W - 2 * M
INK = '#152441'
MUTED = '#58657A'
BLUE = '#0755D9'
CYAN = '#08A6C3'
PALE = '#EFF5FF'
LINE = '#DCE4F0'
GREEN = '#087557'
GREEN_PALE = '#EBF8F2'
AMBER = '#8C5100'
AMBER_PALE = '#FFF5DF'
BG = '#FAFCFF'

c = canvas.Canvas(str(OUT), pagesize=A4, pageCompression=1)
c.setTitle('PikselPano Okul Ağı - Görselli Kurulum Kılavuzu')
c.setAuthor('Can Akalın')
c.setSubject('Windows ve Linux pano bilgisayarı, yerel ağdan yönetim ve yeniden açılış')
c.setCreator('PikselPano')


def fill(color):
    c.setFillColor(toColor(color))


def stroke(color):
    c.setStrokeColor(toColor(color))


def box(x, y, w, h, color='white', border=None, radius=10):
    fill(color)
    if border:
        stroke(border)
    c.roundRect(x, H - y - h, w, h, radius, stroke=bool(border), fill=1)


def line(x1, y1, x2, y2, color=LINE, width=1):
    stroke(color)
    c.setLineWidth(width)
    c.line(x1, H - y1, x2, H - y2)


def text(x, y, s, size=11, color=INK, font='UI', align='left'):
    assert '\u2011' not in s and '\u2013' not in s and '\u2014' not in s, s
    fill(color)
    c.setFont(font, size)
    if align == 'center':
        c.drawCentredString(x, H - y - size, s)
    elif align == 'right':
        c.drawRightString(x, H - y - size, s)
    else:
        c.drawString(x, H - y - size, s)


def para(x, y, w, s, size=11, color=INK, leading=None, bold=False, max_h=None):
    style = ParagraphStyle('body', fontName='UI-Bold' if bold else 'UI', fontSize=size,
                           leading=leading or size * 1.42, textColor=HexColor(color),
                           spaceAfter=0, allowWidows=0, allowOrphans=0)
    p = Paragraph(s, style)
    _, h = p.wrap(w, H)
    if max_h is not None:
        assert h <= max_h, f'Paragraph too tall ({h} > {max_h}): {s}'
    assert y + h <= H - 43, f'Paragraph outside page: {s}'
    p.drawOn(c, x, H - y - h)
    return h


def pill(x, y, label, color=BLUE, bg=PALE, size=9):
    w = pdfmetrics.stringWidth(label, 'UI-Bold', size) + 20
    box(x, y, w, 23, bg, radius=11)
    text(x + 10, y + 4, label, size, color, 'UI-Bold')
    return w


def number(x, y, n, color=BLUE):
    fill(color)
    c.circle(x + 12, H - y - 12, 12, stroke=0, fill=1)
    text(x + 12, y + 4, str(n), 11, 'white', 'UI-Bold', 'center')


def step(x, y, n, title, body, w=CW):
    number(x, y, n)
    text(x + 35, y - 1, title, 12, INK, 'UI-Bold')
    h = para(x + 35, y + 21, w - 35, body, 10.5)
    return max(28, 21 + h)


def arrow(x1, y1, x2, y2, color=BLUE, width=2):
    line(x1, y1, x2, y2, color, width)
    a = math.atan2(y2 - y1, x2 - x1)
    for delta in [-0.48, 0.48]:
        line(x2, y2, x2 - 7 * math.cos(a + delta), y2 - 7 * math.sin(a + delta), color, width)


def button(x, y, w, label, primary=True, size=10):
    box(x, y, w, 31, BLUE if primary else 'white', None if primary else LINE, radius=6)
    assert pdfmetrics.stringWidth(label, 'UI-Bold', size) < w - 12, label
    text(x + w / 2, y + 8, label, size, 'white' if primary else INK, 'UI-Bold', 'center')


def label(x, y, s):
    text(x, y, s, 8.5, MUTED, 'UI-Italic')


def note(y, title, body, kind='info', h=72, x=M, w=CW):
    color, pale = (AMBER, AMBER_PALE) if kind == 'warn' else (BLUE, PALE)
    box(x, y, w, h, pale, radius=9)
    box(x, y + 9, 3, h - 18, color, radius=1)
    text(x + 15, y + 11, title, 11, color, 'UI-Bold')
    para(x + 15, y + 31, w - 30, body, 10, color, max_h=h - 39)


def browser(x, y, w, h, address, title=None):
    box(x, y, w, h, 'white', LINE, radius=9)
    box(x + 1, y + 1, w - 2, 30, '#F0F3F8', radius=8)
    fill(HexColor('#F0F3F8'))
    c.rect(x + 1, H - y - 32, w - 2, 14, stroke=0, fill=1)
    for i in range(3):
        fill(HexColor('#BAC6D8'))
        c.circle(x + 12 + i * 8, H - y - 14, 2.2, stroke=0, fill=1)
    box(x + 42, y + 6, w - 53, 18, 'white', radius=4)
    text(x + 49, y + 8, address, 8, MUTED, 'Code')
    if title:
        text(x + 17, y + 46, title, 15, INK, 'UI-Bold')


def monitor(x, y, w, h, board=False, title=None):
    box(x, y, w, h, INK, radius=8)
    box(x + 6, y + 6, w - 12, h - 18, '#F4F7FD', radius=3)
    if board:
        box(x + 12, y + 13, w - 24, 16, BLUE, radius=3)
        text(x + 18, y + 16, 'ÖRNEK OKUL PANOSU', 7, 'white', 'UI-Bold')
        ww = (w - 36) / 3
        for i in range(3):
            box(x + 12 + i * (ww + 6), y + 35, ww, h - 65, 'white', LINE, radius=3)
        text(x + 18, y + 42, 'DUYURU', 6.2, BLUE, 'UI-Bold')
        text(x + 18 + ww + 6, y + 42, 'MEDYA', 6.2, BLUE, 'UI-Bold')
        text(x + 18 + 2 * (ww + 6), y + 42, 'DERS', 6.2, BLUE, 'UI-Bold')
        for i in range(2):
            line(x + 18, y + 58 + i * 8, x + 5 + ww, y + 58 + i * 8, LINE, 2)
        box(x + 12, y + h - 24, w - 24, 6, '#CCDCF8', radius=2)
    elif title:
        text(x + w / 2, y + 31, title, 10, BLUE, 'UI-Bold', 'center')
        box(x + 18, y + 56, w - 36, 12, 'white', LINE, radius=3)
        box(x + 18, y + 75, w - 55, 12, 'white', LINE, radius=3)
    fill(INK)
    c.rect(x + w * .43, H - y - h - 13, w * .14, 13, stroke=0, fill=1)
    box(x + w * .3, y + h + 10, w * .4, 5, INK, radius=2)


def file_icon(x, y, suffix='.json', color=BLUE):
    box(x, y, 43, 51, 'white', color, radius=3)
    line(x + 27, y + 1, x + 27, y + 13, color)
    line(x + 27, y + 13, x + 42, y + 13, color)
    text(x + 21.5, y + 25, suffix, 9, color, 'Code', 'center')


def header(page, section, title, subtitle):
    c.setPageSize(A4)
    fill('white')
    c.rect(0, 0, W, H, stroke=0, fill=1)
    c.bookmarkPage(f'section-{page}')
    c.addOutlineEntry(section, f'section-{page}', 0, False)
    c.drawImage(str(ASSETS / '02_PikselPano_Sloganli_Logo.png'), M, H - 68,
                width=164, height=54.6, mask='auto', preserveAspectRatio=True)
    text(W - M, 30, 'OKUL AĞI SÜRÜMÜ', 9, MUTED, 'UI-Bold', 'right')
    text(W - M, 45, 'Görselli kurulum kılavuzu', 9, MUTED, 'UI', 'right')
    line(M, 77, W - M, 77)
    upper_section = section.translate(str.maketrans({'i': 'İ', 'ı': 'I'})).upper()
    pill(M, 93, f'{page:02d}  /  {upper_section}')
    text(M, 129, title, 25, INK, 'UI-Bold')
    para(M, 170, CW, subtitle, 11.5, MUTED, max_h=35)
    line(M, H - 40, W - M, H - 40)
    text(M, H - 29, 'PikselPano  |  Deneme sürümü  |  09.10.2026', 8, MUTED)
    text(W - M, H - 29, f'{page} / 8', 8, MUTED, 'UI', 'right')


def end():
    c.showPage()


# 1 - Donanım ve ağ ilişkisi; kapağın kendisi de bir kullanım sayfasıdır.
header(1, 'Başlamadan önce', 'Hangi bilgisayara ne kurulacak?',
       'TV’ye bağlı bilgisayar panoyu çalıştırır. Yetkili personel aynı okul ağındaki başka bir bilgisayardan düzenler.')
box(M, 222, CW, 305, BG, LINE)
monitor(65, 247, 206, 120, board=True)
text(168, 385, 'TV / EKRAN', 11, INK, 'UI-Bold', 'center')
box(67, 420, 202, 83, PALE, radius=8)
text(82, 431, 'Pano bilgisayarı', 13, BLUE, 'UI-Bold')
para(82, 453, 174, '<b>Kurulum burada yapılır.</b><br/>Kayıtlar burada saklanır.', 10.5)
line(168, 405, 168, 420, CYAN, 2)
monitor(352, 265, 163, 104, title='AYARLAR')
text(433.5, 389, 'PERSONEL BİLGİSAYARI', 10.5, INK, 'UI-Bold', 'center')
box(337, 420, 191, 83, GREEN_PALE, radius=8)
text(352, 431, 'Tarayıcı yeterli', 13, GREEN, 'UI-Bold')
para(352, 453, 163, 'Ek kurulum gerekmez.<br/>Şifreyle giriş yapılır.', 10.5)
arrow(282, 462, 325, 462, CYAN)
arrow(325, 462, 282, 462, CYAN)
text(304, 438, 'LAN', 9, CYAN, 'UI-Bold', 'center')
label(M + 14, 513, 'Şema: cihazlar aynı okul ağına kablo veya Wi-Fi ile bağlıdır.')
step(M, 550, 1, 'Önce pano bilgisayarını hazırlayın',
     'Windows veya Linux paketini yalnızca bu bilgisayara kurun. TV, bu bilgisayarın görüntüsünü gösterir.')
step(M, 621, 2, 'Ardından başka bilgisayardan bağlanın',
     'Ayarlar &gt; Okul Ağı bölümündeki adresi kullanın. Pano bilgisayarı açık ve aynı ağda olmalıdır.')
note(704, 'Web sürümü ayrı kalır',
     'Bu sürüm mevcut pikselpano.com kayıtlarını kendiliğinden değiştirmez. Geçiş, yedek dosyasıyla yapılır.', h=72)
end()


# 2 - Kullanıcı kendi işletim sistemi sütununu izler.
header(2, 'Kurulum', 'Pano bilgisayarına kurun',
       'Windows’ta kurulum sihirbazını, Linux’ta dağıtımınızın yazılım yükleyicisini kullanın. Arşiv çıkarmanız gerekmez.')
cols = [(M, 'WINDOWS', '.exe kurulum dosyası', 'Kurulum sihirbazı', 'Windows 10 veya üzeri, 64 bit'),
        (M + 269, 'LINUX', '.deb (Pardus/Ubuntu) / .rpm (Fedora)', 'Yazılım yükleyicisi', 'Masaüstü oturumu olan 64 bit Linux')]
for x, os_name, archive, installer, requirement in cols:
    w = 254
    box(x, 225, w, 347, 'white', LINE)
    pill(x + 15, 240, os_name)
    para(x + 15, 276, w - 30, requirement, 10.5)
    number(x + 15, 310, 1)
    text(x + 49, 313, 'Paketi indirin', 11, INK, 'UI-Bold')
    text(x + 16, 339, archive, 8.3, MUTED, 'Code')
    number(x + 15, 365, 2)
    text(x + 49, 368, 'Kurucuyu açın', 11, INK, 'UI-Bold')
    box(x + 15, 403, w - 30, 91, BG, LINE, radius=6)
    text(x + 27, 414, 'İleri / Kur adımlarını izleyin', 8.5, MUTED)
    box(x + 25, 440, w - 50, 37, PALE, BLUE, radius=5)
    box(x + 35, 447, 15, 21, 'white', BLUE, radius=2)
    text(x + 60, 448, installer, 10, BLUE, 'UI-Bold')
    text(x + 25, 483, 'Seçili satır örnek çizimdir.', 8, MUTED, 'UI-Italic')
    number(x + 15, 519, 3)
    text(x + 49, 522, 'PikselPano’yu açın', 11, INK, 'UI-Bold')
    para(x + 49, 543, w - 64, 'Uygulama menüsündeki kısayolu kullanın.', 9.8)
note(592, 'Linux kurulumunda yönetici onayı gerekir',
     'İlk açılış, panoyu yalnızca o kullanıcının otomatik başlangıcına ekler. Windows kurucusu dijital imzalı değildir; okulun güvenlik politikasını aşmayın.', h=72)
box(M, 679, CW, 98, GREEN_PALE)
text(M + 15, 691, 'Ayrıca Node.js veya Python kurmayın', 12, GREEN, 'UI-Bold')
para(M + 15, 713, CW - 30,
     'Paket gerekli çalışma ortamını içerir. Chrome, Edge, Chromium veya Helium kurulu olmalıdır. Windows kurulumu mevcut kullanıcı hesabına yapılır.', 10.5)
para(M + 15, 753, CW - 30,
     'Linux alt sınırı: glibc 2.28+, kernel 4.18+. ARM ve 32 bit paket yoktur.', 9, GREEN)
end()


# 3 - İlk şifre ve ayarlara giriş.
header(3, 'İlk açılış', 'Yönetim şifresini belirleyin',
       'İlk kurulum pano bilgisayarında tamamlanır. Diğer bilgisayarlarda giriş yaparken aynı şifre kullanılır.')
browser(M, 225, CW, 334, 'https://127.0.0.1:9443/display')
box(M + 91, 273, CW - 182, 262, BG, LINE)
text(M + CW / 2, 288, 'Okul Ağı Sürümü', 16, INK, 'UI-Bold', 'center')
para(M + 108, 317, CW - 216, 'Bir yönetim şifresi belirleyin.', 10.5, MUTED)
text(M + 108, 351, 'Yönetim şifresi', 10, INK, 'UI-Bold')
box(M + 108, 371, CW - 216, 32, 'white', LINE, radius=5)
text(M + 119, 376, '••••••••••••', 13, MUTED)
text(M + 108, 416, 'Şifreyi tekrar girin (en az 12 karakter)', 9.4, INK, 'UI-Bold')
box(M + 108, 437, CW - 216, 32, 'white', LINE, radius=5)
text(M + 119, 442, '••••••••••••', 13, MUTED)
button(M + 108, 484, CW - 216, 'Kurulumu Tamamla')
label(M + 14, 544, 'Ekran şeması: metinler uygulamadaki alanları gösterir; gerçek ekran görüntüsü değildir.')
step(M, 582, 1, 'En az 12 karakterlik bir şifre yazın',
     'İkinci alana aynı şifreyi girin ve <b>Kurulumu Tamamla</b> düğmesine basın. Şifreyi yalnızca yetkili personelle paylaşın.')
step(M, 657, 2, 'Pano ekranından ayarlara geçin',
     'Panoya sağ tıklayın. <b>Pano Menüsü &gt; Ayarlar</b> yolunu izleyin. Yönetim oturumu açıldığında yedekleme ve ağ adresi buradadır.')
note(732, 'Şifre ekranı uzak bilgisayarda açılmazsa',
     'İlk kurulumu TV’ye bağlı pano bilgisayarında tamamlayın; ardından uzaktan giriş yapın.', h=60)
end()


# 4 - Güvenli aktarım; yedeğin mevcut panoyu değiştirdiği özellikle görünür.
header(4, 'Eski panoyu aktarma', 'Mevcut panonuzu taşıyın',
       'Duyurular, medya, ayarlar ve widget yerleşimi yedek dosyasında taşınır. Orijinal yedeği başka bir yerde saklayın.')
box(M, 223, CW, 108, BG, LINE)
file_icon(M + 229, 242)
box(M + 15, 243, 174, 54, PALE)
text(M + 102, 251, 'ESKİ WEB PANOSU', 10, BLUE, 'UI-Bold', 'center')
text(M + 102, 270, 'Yedeği indir', 10, INK, 'UI', 'center')
box(M + 330, 243, 177, 54, GREEN_PALE)
text(M + 418, 251, 'OKUL AĞI PANOSU', 10, GREEN, 'UI-Bold', 'center')
text(M + 418, 270, 'Dosyayı incele ve aktar', 10, INK, 'UI', 'center')
arrow(M + 198, 269, M + 219, 269)
arrow(M + 283, 269, M + 320, 269)
label(M + 15, 310, 'Şema: aynı .json dosyası, eski web panosundan yeni yerel panoya aktarılır.')
step(M, 352, 1, 'Eski web panosundan yedeği alın',
     '<b>Ayarlar &gt; Yedekleme &gt; Eksiksiz Yedeği İndir (.json)</b>. Dosyayı pano bilgisayarına taşıyın.')
step(M, 421, 2, 'Okul ağı panosunda dosyayı inceleyin',
     '<b>Ayarlar &gt; Yedekleme &gt; Yedek Dosyasını İncele</b>. İndirdiğiniz .json dosyasını seçin.')
browser(M, 498, CW, 193, 'Okul ağı panosu / Ayarlar / Yedekleme', 'Geri Yükleme Önizlemesi')
para(M + 17, 573, CW - 34, 'Dosya adı, içerik özeti ve kayıt sayılarını kontrol edin.<br/>Beklediğiniz yedeğin seçildiğinden emin olun.', 10.5, MUTED)
button(M + 17, 627, 282, 'Bu Panoyu Yedektekiyle Değiştir', size=10)
button(M + 312, 627, 77, 'İptal', primary=False)
label(M + 17, 670, 'Ekran şeması: düğme, incelemeden sonra yaptığınız son onayı gösterir.')
note(709, 'Bu işlem mevcut yerel panonun yerine yedeği koyar',
     'Beklediğiniz dosya olduğundan emin olmadan onaylamayın. Tamamlandı bildirimi gelene kadar tarayıcıyı kapatmayın; sonra panodaki içerik ve yerleşimi kontrol edin.', kind='warn', h=85)
end()


# 5 - Uzak erişim ve sertifika güven sınırı.
header(5, 'Başka bilgisayardan yönetim', 'Ağ adresiyle bağlanın',
       'Pano bilgisayarında Ayarlar > Okul Ağı bölümünü açın. Orada görünen gerçek adresi personel bilgisayarında kullanın.')
browser(M, 225, CW, 156, 'Pano bilgisayarı / Ayarlar / Okul Ağı', 'Başka bilgisayardan düzenleme')
text(M + 17, 302, 'https://192.168.1.50:9443/settings', 12.2, BLUE, 'Code')
para(M + 17, 328, CW - 34, '<b>Bu IP yalnızca örnektir.</b> Kendi panonuzda görünen adresi kullanın.<br/><font face="Code">127.0.0.1</font> başka bilgisayardan bağlantı için kullanılmaz.', 10)
label(M + 17, 367, 'Ekran şeması; örnek adres gerçek bir okul bilgisayarına ait değildir.')
step(M, 402, 1, 'Sertifika uyarısı varsa önce kimliğini doğrulayın',
     'Tarayıcıdaki sertifikanın <b>SHA-256 parmak izini</b>, pano bilgisayarındaki Okul Ağı ekranında yazan değerle karşılaştırın.')
box(M, 479, CW, 100, GREEN_PALE, radius=8)
text(M + 15, 490, 'Pano bilgisayarındaki değer', 10, GREEN, 'UI-Bold')
text(M + 284, 490, 'Tarayıcı sertifikasındaki değer', 10, GREEN, 'UI-Bold')
box(M + 15, 514, 207, 28, 'white', LINE, radius=5)
box(M + 284, 514, 224, 28, 'white', LINE, radius=5)
text(M + 28, 521, 'SHA-256 parmak izi', 10, MUTED, 'Code')
text(M + 297, 521, 'SHA-256 parmak izi', 10, MUTED, 'Code')
text(M + 252, 517, '=', 18, GREEN, 'UI-Bold', 'center')
para(M + 15, 550, CW - 30, 'Karşılaştırma şeması: örnek bir sertifika değeri yazılmamıştır. Gerçek değerin tamamı eşleşmelidir.', 9.1, GREEN)
step(M, 601, 2, 'Doğruladıktan sonra giriş yapın',
     'Değerler eşleşiyorsa yalnızca bu yerel adres için devam edin. Şifreyi yazın ve <b>Yönetime Giriş Yap</b> düğmesini kullanın. Bir deneme duyurusu kaydedip TV’de kontrol edin.')
note(691, 'Eşleşmiyorsa bağlantıya devam etmeyin',
     'Sertifika ayrıntısını göremiyorsanız BT personeline doğrulatın. BT, TCP 9443’ü yalnızca okulun özel ağında açmalıdır. Modemden port yönlendirmesi yapmayın; panoyu internete açmayın.', kind='warn', h=93)
end()


# 6 - Kullanıcı oturumu, kiosk ve gerçek devam etme davranışı.
header(6, 'Yeniden açılış', 'Açılınca tam ekran pano',
       'Kurulum, uygulamayı kullanıcı oturumu başlangıcına ekler. Kayıtlı içerik ve widget düzeni tekrar yüklenir.')
box(M, 223, CW, 365, BG, LINE)
flow = [
    ('Bilgisayar açılır', 'Güç verilir; işletim sistemi başlar.', PALE, BLUE),
    ('Windows / Linux kullanıcı oturumu açılır', 'Giriş ekranında kalırsa pano başlamaz.', AMBER_PALE, AMBER),
    ('PikselPano başlatıcısı çalışır', 'Yerel sunucu ve pano tarayıcısı açılır.', PALE, BLUE),
    ('Pano doğrudan tam ekran görünür', 'Kayıtlı içerik ve yerleşim geri gelir.', GREEN_PALE, GREEN),
]
for i, (title, body, pale, col) in enumerate(flow):
    y = 239 + i * 83
    number(M + 18, y + 16, i + 1, col)
    box(M + 55, y, CW - 73, 64, pale, radius=7)
    text(M + 69, y + 9, title, 12, col, 'UI-Bold')
    text(M + 69, y + 33, body, 10, INK)
    if i < 3:
        arrow(M + 280, y + 67, M + 280, y + 78, CYAN, 1.6)
note(608, 'Otomatik kullanıcı girişi ayrı bir ayardır',
     'Kurucu giriş ekranını atlamaz. Gerekliyse okulun onayıyla işletim sisteminde otomatik oturum açma ayarlanır.', kind='warn', h=72)
box(M, 693, CW, 104, 'white', LINE)
text(M + 15, 702, '“Kaldığı yerden” ne demek?', 12, INK, 'UI-Bold')
para(M + 15, 724, CW - 30,
     '<b>İçerik ve düzen korunur.</b> Saat ve ders bilgisi güncel zamana göre hesaplanır. Slayt/video son saniyesinden değil, baştan oynar. Tam ekrandan çıkış: <b>Alt+F4</b>. Yeniden açış: uygulama menüsündeki <b>PikselPano</b> kısayolu.', 10.2)
text(M + 15, 770, 'Windows klasörü: %LOCALAPPDATA%\\PikselPano\\App', 8.3, MUTED, 'Code')
text(M + 15, 782, 'Linux uygulama klasörü: /opt/pikselpano-okul-agi', 8.3, MUTED, 'Code')
end()


# 7 - Kabul kontrolü ve kalıcı veri koruma.
header(7, 'Kontrol ve yedekleme', 'Okulda deneyin, sonra kullanın',
       'Mevcut çalışan panonun yerine koymadan önce okul cihazında en az bir gün deneyin. Şu beş kontrolü tamamlayın.')
checks = [
    ('Uzaktan kayıt', 'Diğer bilgisayardan bir duyuru kaydedin; TV’de değiştiğini görün.'),
    ('Uzaktan yerleşim', 'Bir widget’ın yerini değiştirin; yeni düzenin panoya geldiğini görün.'),
    ('Yeniden başlatma', 'Oturum açıldıktan sonra tam ekran, içerik ve düzeni kontrol edin.'),
    ('İnternetsiz çalışma', 'Yalnızca interneti kesin, okul ağını açık bırakın. Yerel içerik kalmalı.'),
    ('Bir günlük gözlem', 'Donma veya kopma olmadığını izleyin. Video kullanımını ayrıca deneyin.'),
]
for i, (title, body) in enumerate(checks):
    y = 222 + i * 57
    box(M, y, CW, 49, BG if i % 2 == 0 else 'white', LINE, radius=6)
    box(M + 13, y + 15, 17, 17, 'white', MUTED, radius=2)
    text(M + 42, y + 7, title, 10.7, INK, 'UI-Bold')
    text(M + 42, y + 27, body, 9.4, MUTED)
box(M, 522, CW, 92, GREEN_PALE)
text(M + 15, 533, 'Yedeği başka cihazda saklayın', 12, GREEN, 'UI-Bold')
para(M + 15, 557, CW - 30,
     '<b>Ayarlar &gt; Yedekleme &gt; Eksiksiz Yedeği İndir (.json)</b> yolunu kullanın. Önemli düzenlemelerden sonra ve düzenli aralıklarla dosyayı başka diske veya bilgisayara kopyalayın. Çalışan SQLite dosyalarını elle taşımayın.', 10.3)
text(M, 630, 'Sorun çıkarsa ilk bakılacaklar', 13, INK, 'UI-Bold')
para(M, 657, CW,
     '<b>Bağlanamıyor:</b> Pano PC açık mı? Aynı ağda mısınız? Adres doğru mu? BT’ye TCP 9443 ve ağ/VLAN izinlerini kontrol ettirin.<br/>'
     '<b>Açılışta pano yok:</b> Kullanıcı oturumunu kontrol edin; PikselPano kısayolunu bir kez açın.<br/>'
     '<b>Hava/haber/video yok:</b> Bu içerikler internet gerektirir. Tüm PC kilitleniyorsa başlatıcı bunu gidermez; video/GPU sorunları ayrıca incelenmelidir.', 9.7, leading=14.4)
line(M, 750, W - M, 750)
text(M, 761, 'Kayıt dosyalarını silmeyin; tls.json özel anahtar içerir, paylaşmayın.', 9, AMBER)
text(M, 779, 'Destek: destek@pikselpano.com', 9, BLUE, 'UI-Bold')
end()

# 8 - İşletim sisteminin kaldırma ekranı ve kalan kayıtlar.
header(8, 'Güncelleme ve kaldırma', 'Uygulama gider, kayıtlar kalır',
       'Kaldırıcı uygulamayı ve standart başlangıç kaydını temizler. Duyurular, medya, ayarlar ve widget düzeni korunur.')
for x, title, route in [(M, 'Windows', 'Ayarlar > Uygulamalar > Yüklü uygulamalar'),
                         (M + 269, 'Linux', 'Yazılım / paket yöneticisi')]:
    box(x, 224, 254, 250, 'white', LINE)
    pill(x + 15, 239, title)
    para(x + 15, 277, 224, route, 10, MUTED)
    box(x + 15, 330, 224, 104, BG, LINE, radius=6)
    para(x + 28, 345, 198, 'PikselPano Okul Ağı' if title == 'Windows' else 'pikselpano-okul-agi', 12, INK, bold=True)
    button(x + 28, 388, 100, 'Kaldır', primary=False)
    label(x + 15, 450, 'Kaldırma ekranı şemasıdır.')
box(M, 496, CW, 130, GREEN_PALE)
text(M + 15, 508, 'Korunan veri klasörü', 12, GREEN, 'UI-Bold')
text(M + 15, 540, 'Windows: %LOCALAPPDATA%\\PikselPano\\OkulAgi', 9, INK, 'Code')
text(M + 15, 562, 'Linux: ~/.local/share/PikselPano/OkulAgi', 9, INK, 'Code')
para(M + 15, 588, CW - 30, 'Linux’ta özel XDG veri yolu kullanıyorsanız kayıtlar o konumda kalır. Yeniden kurunca aynı kullanıcı hesabında kayıtlar geri gelir.', 10, GREEN)
step(M, 645, 1, 'Güncelleme için yeni kurucuyu üzerine yükleyin',
     'Önce <b>Ayarlar &gt; Yedekleme</b> bölümünden yedek alın. Kurulumdan sonra kısayolu açın. Eski Linux arşivinden geçiyorsanız ardından bilgisayarı yeniden başlatın; veri klasörü aynı kalır.')
note(729, 'Kayıtları tamamen silmek ayrı bir işlemdir',
     'Veri klasörünü silmeyin. Özel XDG başlangıç kaydı kalırsa BT’ye doğrulatın; uygulama yokken otomatik başlatılmaz.', kind='warn', h=68)
end()

c.save()

# Yeni bir kılavuz için küçük içerik ve sayfa bütünlüğü kontrolü.
reader = PdfReader(str(OUT))
assert len(reader.pages) == 8, len(reader.pages)
contents = '\n'.join(p.extract_text() or '' for p in reader.pages)
for required in ['Kurulum sihirbazı', '.deb', '.rpm', 'Kaldır', 'OkulAgi', 'en az 12', 'SHA-256', '127.0.0.1',
                 'Alt+F4', 'Eksiksiz Yedeği İndir', 'destek@pikselpano.com',
                 'kullanıcı oturumu', 'port yönlendirmesi']:
    assert required in contents, f'Missing guide content: {required}'
assert 'Kur.bat' not in contents and 'Kur.sh' not in contents
for p in reader.pages:
    assert tuple(float(v) for v in p.mediabox)[2:] == (W, H) or abs(float(p.mediabox.width) - W) < .01
print(f'Created: {OUT}')
print(f'PASS: {len(reader.pages)} A4 pages; required guide content and Turkish text extracted.')
