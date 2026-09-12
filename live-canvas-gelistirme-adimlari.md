# Live-Canvas Geliştirme Planı (Ücretsiz Kütüphanelerle)

Bu plan, yapılacaklar dosyasındaki gereksinimlere göre, **ücretli kütüphane ve ücretli API hizmetleri kullanmadan** Live-Canvas projesini hangi ana adımlarla geliştirebileceğinizi özetler.

Toplam: **12 ana adım**

Her adım, kendi içinde alt görevlere bölünebilir; burada sadece ana fazlar listelenmiştir.

---

## 1. Temel Mimari Tasarım ve Teknoloji Seçimi

1. Projenin genel mimarisini belirle (frontend, backend, gerçek zamanlı iletişim katmanı).
2. Kullanılacak ücretsiz teknolojileri seç:
   - Web uygulaması çatısı (örneğin: React, Vue, Svelte veya benzeri; ücretsiz).
   - Backend için ücretsiz çözüm (örneğin: Node.js, Python, Go vb.).
   - Gerçek zamanlı iletişim için WebSocket / WebRTC tabanlı mimari.
3. Monolit mi, mikro servis mi, hangisinin bu ölçek için uygun olduğuna karar ver.
4. Güvenlik, ölçeklenebilirlik ve veri gizliliği için temel prensipleri yazılı hale getir.
5. Proje oluşturulurken uzun kod dosyaları oluşturmaktan kaçın. 
   - Farklı bileşenler için ayrı dosyalar oluştur.
   - Modüler yapı kur.
   - Düzenleme yapmak istendiğinde uzun kodlarla uğraşmak yerine, daha küçük ve daha yönetilebilir parçalara böl.

---

## 2. Proje Altyapısı ve Geliştirme Ortamı Kurulumu

1. Proje dizin yapısını oluştur.
2. Paket yönetimi, derleme ve geliştirme sunucusunu ayarla.
3. Ortam değişkenleri yapısını oluştur (gizli anahtarlar olmadan, ücretsiz servislerle uyumlu).
4. Kod kalitesi araçlarını ekle (lint, format, test koşucusu gibi ücretsiz araçlar).
5. Git çalışma akışını ve temel branch stratejisini belirle.

---

## 3. Kullanıcı Kayıt ve Giriş Sistemi

1. Kullanıcı modeli (e‑posta, parola, isim vb.) tasarla.
2. Ücretsiz çözümlerle kimlik doğrulama:
   - Kendi JWT / session tabanlı giriş sistemini kur.
3. Kayıt, giriş, çıkış ve parola sıfırlama uç noktalarını oluştur.
4. Temel giriş / kayıt ekranlarını uygula.
5. Giriş yapmamış kullanıcıların yetkisiz erişimlerini engelleyecek middleware katmanını yaz.

---

## 4. Proje ve Pano (Canvas) Modelinin Tasarımı

1. Kullanıcı, proje ve pano ilişkilerini modelle:
   - Bir kullanıcının birden fazla projesi olabilir.
   - Her projenin bir veya birden fazla panosu (canvas) olabilir.
2. Pano meta verilerini tanımla (isim, açıklama, oluşturma tarihi, görünürlük vb.).
3. Canvas içeriği için veri yapısını belirle:
   - Çizimler, şekiller, tablolar, semboller, dış kaynak kartları vb.
4. Proje ve pano CRUD (oluştur, oku, güncelle, sil) uç noktalarını yaz.
5. Kullanıcıya ait projeleri listeleyen ekranları oluştur.

---

## 5. Ekip Çalışması ve Yetkilendirme Sistemi

1. Proje ve pano için rol modelini tasarla (sahip, düzenleyici, görüntüleyici vb.).
2. Kullanıcıların projeye ekip üyesi olarak eklenmesi için mekanizma geliştir.
3. Her rol için izin setlerini tanımla:
   - İçerik düzenleme izni.
   - Pano / proje ayarlarını değiştirme izni.
   - Dış bağlantı paylaşma izni.
4. Backend tarafında rol tabanlı erişim kontrolü (RBAC) katmanını uygula.
5. Proje sahibi için yetkilendirme ayarlarını yönetebileceği ekranlar ekle.

---

## 6. Gerçek Zamanlı İşbirliği Altyapısı

1. Ücretsiz, kendi barındırılan bir gerçek zamanlı sunucu tasarla:
   - WebSocket sunucusu (örneğin: kendi Node.js WebSocket sunucun).
2. Pano üzerinde yapılan değişikliklerin gerçek zamanlı olarak diğer kullanıcılara iletilmesi için olay protokolü tasarla:
   - Örneğin: "shape_added", "item_moved", "text_updated" vb. olay tipleri.
3. Bağlantı / yeniden bağlanma, oda (room) mantığı ve kullanıcı durumunu yönet.
4. Aynı anda düzenleme çatışmalarını (conflict) azaltmak için basit bir senkronizasyon stratejisi uygula.
5. Gerçek zamanlı altyapıyı test etmek için basit bir deneme panosu oluştur.

---

## 7. Canvas Editörü (Çizim, Tablolar, Semboller)

1. Canvas çizim alanını oluştur:
   - Pan ve zoom destekli bir çalışma alanı.
   - Her Canvas için isim özelliği ve ne için kullanıldığını belirten açıklama alanı.
2. Ücretsiz/OSS tabanlı bir çizim katmanı kullan veya kendin geliştir.
3. Temel şekilleri ekle (dikdörtgen, daire, ok, metin kutusu vb.).
4. Tablolar ve basit diyagramlar için bileşenler oluştur.
5. Nesnelerin sürükle‑bırak, boyutlandırma ve katmanlama (z‑index) özelliklerini ekle.
6. Tüm bu değişiklikleri gerçek zamanlı altyapı ile entegre et.

---

## 8. Dış Kaynak Entegrasyonları (Sadece Ücretsiz / Kamuya Açık İçerikler)

Bu adımda **ücretli API ve ücretli kütüphane kullanmadan**, mümkün oldukça gömülebilir (embed) ve halka açık verileri kullanmaya odaklan.

1. Desteklenecek dış kaynak tiplerini detaylandır:
   - YouTube video bağlantısı.(Youtube videolarının eklendiğinde Canvas içerisinde oynatılabilir olduğundan emin ol.)
   - X (Twitter) gönderi bağlantısı.(Twitter gönderilerinin eklendiğinde Canvas içerisinde görüntülenebilir olduğundan emin ol.)
   - Instagram gönderi bağlantısı (kamuya açık).(Instagram gönderilerinin eklendiğinde Canvas içerisinde görüntülenebilir olduğundan emin ol.)
   - GitHub depo / issue / PR bağlantıları.(Github proje bağlantısı eklendiğin proje anasayfasında bulunan özet-açıklama bilgilerini canvasda göster.)
   - Reddit gönderi bağlantıları.(Reddit gönderilerinin eklendiğinde Canvas içerisinde görüntülenebilir olduğundan emin ol.)
   - Görsel URL ve genel website URL’leri.(Görsel URL’ler eklendiğinde Canvas içerisinde görüntülenebilir olduğundan emin ol.)(Kullanıcı bir web sitesinin anlık resmini eklemek istediğinde örneğin google.com bu adrese gidip google.com'un sayfa görüntüsünü alıp projeye ekle özelliği ekle.)
2. Her bir kaynak tipi için pano üzerinde gösterilecek “kart” tasarımını belirle.
3. Mümkün olan yerlerde sadece URL üzerinden gömme (embed) özelliğini kullan:
   - Örneğin: YouTube yerleşik embed iframe yapısı.
4. Website URL’leri için ücretsiz yöntemlerle sayfa önizleme resmi oluşturma:
   - Tarayıcı tarafında basit bir meta bilgi çekme ve gösterme.
   - Veya tamamen manuel olarak link + kullanıcı notu şeklinde kart tasarımı.
5. Dış kaynak öğelerini canvas içindeki diğer nesneler gibi taşıma ve konumlandırma desteği ekle.

---

## 9. Live-Stream ile Bağlantılı İzleme Deneyimi

Bu adımda, pano üzerinde yapılan değişikliklerin, dışarıdaki izleyiciler için neredeyse anlık izlenebilmesi hedeflenir.

1. “İzleyici” modunu tasarla:
   - Sadece görüntüleme izni olan kullanıcı tipi.
2. Gerçek zamanlı altyapıdan gelen değişiklik olaylarını, izleyici tarafında sadece görsel güncelleme olarak işle.
3. Pano sahibinin, bir “oturumu başlat” diyerek canlı çalışma akışını başlatabileceği mekanizmayı oluştur.
4. Live-stream platformlarının ücretli API’lerine bağlı kalmadan, pano URL’sinin stream açıklamasında kullanılabileceği bir senaryo tasarla:
   - Örneğin: Kullanıcı bağımsız olarak video yayını yaparken, izleyiciler paralel olarak bu pano bağlantısını açıp anlık değişiklikleri görebilir.
5. Gecikme, performans ve çoklu izleyici durumlarını test et.

---

## 10. Giriş Yapmamış Kullanıcılar için Erişim ve Paylaşılabilir Bağlantılar

1. Her pano için paylaşılabilir bir genel bağlantı üret:
   - Rastgele, tahmin edilmesi zor bir token kullan.
2. Bu bağlantıyı kullanan giriş yapmamış kullanıcılar için “salt okunur” görüntüleme modunu uygula.
3. Pano sahibinin, bağlantıyı iptal edebilmesi veya yeniden oluşturabilmesi için ayar ekranı ekle.
4. Paylaşılan bağlantılar üzerinden gelen trafiğin istatistiklerini (temel sayım) tut.

---

## 11. Yetki ve İzin Yönetimi Ekranları

1. Proje sahibi için:
   - Ekip üyeleri üzerinde rol atama ve değiştirme ekranı.
   - Dış bağlantı izinlerini yönetme (pano dışarıya açık/kapalı).
   - Live-stream / canlı izleme iznini açma / kapama seçenekleri.
2. Pano bazında:
   - Hangi panoların sadece ekip içinde, hangilerinin paylaşımlı olduğunun ayarlanması.
3. Tüm bu ayarların backend’deki yetkilendirme katmanı ile tam uyumlu çalıştığını doğrula.

---

## 12. Test, Güvenlik Kontrolleri ve İlk Yayına Hazırlık

1. Birim testleri ve entegrasyon testlerini yaz:
   - Özellikle kimlik doğrulama, yetkilendirme ve gerçek zamanlı senkronizasyon için.
2. Güvenlik kontrolleri:
   - Yetkisiz pano erişimi testleri.
   - Token / oturum yönetimi testleri.
   - XSS, CSRF gibi temel web güvenlik risklerine karşı önlemler.
3. Performans ve yük testleri için ücretsiz araçlar kullan.
4. Ücretsiz veya düşük maliyetli bir barındırma altyapısına (örneğin kendi sunucun, ücretsiz katmana sahip bulut sağlayıcılar) ilk dağıtımı hazırla.
5. Dokümantasyonu gözden geçir ve minimum kullanılabilir ürün (MVP) için gerekli akışların eksiksiz çalıştığını doğrula.

---

Bu 12 ana adım tamamlandığında, Live-Canvas için:

- Kullanıcı kayıt / giriş sistemi,
- Çoklu proje ve pano yapısı,
- Ekip çalışması ve rol bazlı yetkilendirme,
- Gerçek zamanlı ortak çalışma,
- Dış kaynaklardan içerik ekleme,
- Giriş yapmamış kullanıcılar için canlı takip edilebilir paylaşılabilir pano bağlantıları

işlevleri, **ücretli kütüphane ve ücretli API’lere bağımlı olmadan** hayata geçirilebilir.

