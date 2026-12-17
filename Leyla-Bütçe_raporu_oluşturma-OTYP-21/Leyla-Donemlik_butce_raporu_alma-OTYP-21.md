### 1. Tanım
Bir Muhasebe Sorumlusu olarak,  
İstiyorum ki belirli bir tarih aralığını seçerek toplam gelir, toplam gider ve net bakiye hesaplamalarını içeren dönemlik bütçe raporu alabiliyim ve bu raporu PDF / Excel formatında indirebileyim,  
Böylece yönetim kuruluna topluluğun mali durumunu düzenli ve anlaşılır bir şekilde sunabileyim.

### 2. Kabul Kriterleri 
* **AC-01 (Tarih Aralığı Seçimi):** Kullanıcı, başlangıç ve bitiş tarihi seçerek belirli bir dönemi filtreleyebilmelidir; bitiş tarihi başlangıç tarihinden önce seçilememelidir.
* **AC-02 (Otomatik Mali Hesaplama):** Seçilen tarih aralığındaki onaylı işlemler baz alınarak toplam gelir, toplam gider ve net bakiye sistem tarafından otomatik olarak hesaplanmalı ve ekranda görüntülenmelidir.
* **AC-03 (Rapor Dışa Aktarma / İndirme):** Oluşturulan bütçe raporu kullanıcı tarafından **PDF** veya **Excel (.xlsx)** biçiminde indirilebilmelidir.
* **AC-04 (Yetkilendirme):** Dönemlik bütçe raporu oluşturma ve indirme işlemlerini yalnızca "Muhasebe Sorumlusu" rolündeki kullanıcı yapabilmelidir.

### 3. Test Senaryosu 
* **Given (Önkoşul):** Kullanıcı Muhasebe Sorumlusu rolüyle "Bütçe Raporları" sayfasındadır ve sistemde ilgili döneme ait toplam 5.000 TL gelir ile 2.000 TL gider kaydı bulunmaktadır.
* **When (Eylem):** Başlangıç ve bitiş tarihini seçip "Rapor Oluştur" butonuna basar, ardından format olarak "PDF" seçeneğini tıklayarak "İndir"e basar.
* **Then (Sonuç):** Sistem ekranda Toplam Gelir: 5.000 TL, Toplam Gider: 2.000 TL ve Net Bakiye: 3.000 TL olarak hesaplar ve raporu PDF dosyası olarak cihaza indirir.

### 4. Veri Alanları

| Alan Adı | Veri Tipi | Zorunlu mu? | Açıklama |
| :--- | :--- | :---: | :--- |
| `report_id` | String | Evet | Benzersiz bütçe raporu numarası |
| `department_id` | String | Hayır | Raporun filtrelendiği departman numarası (Boş bırakılırsa tüm departmanlar) |
| `start_date` | Date | Evet | Rapor dönemi başlangıç tarihi |
| `end_date` | Date | Evet | Rapor dönemi bitiş tarihi |
| `total_income` | Decimal | Evet | Seçilen aralıktaki toplam gelir tutarı (TL) |
| `total_expense` | Decimal | Evet | Seçilen aralıktaki toplam gider tutarı (TL) |
| `net_balance` | Decimal | Evet | Toplam gelir ile toplam gider arasındaki fark (TL) |
| `export_format` | Enum | Evet | İndirme dosya formatı (`PDF` / `EXCEL`) |
| `generated_by` | String | Evet | Raporu oluşturan muhasebe sorumlusu ID'si |
| `generated_at` | DateTime | Evet | Raporun oluşturulduğu tarih ve saat |