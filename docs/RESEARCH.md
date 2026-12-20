# RESEARCH.md — Langkah 1 (20 Des 2026)

Riset hari pertama untuk Thinkprint (ConstructEd 2026). Semua halaman di bawah dibuka langsung pada 20 Des 2026 kecuali disebut lain. Yang tidak bisa dibuka ditandai jelas.

---

## 1. Hackathon: apa yang berubah dibanding PRD

Sumber: [halaman utama](https://constructed-2026.devpost.com/), [rules](https://constructed-2026.devpost.com/rules), [updates](https://constructed-2026.devpost.com/updates), [FAQ](https://constructed-2026.devpost.com/updates/48322-frequent-questions), [forum](https://constructed-2026.devpost.com/forum_topics), [galeri](https://constructed-2026.devpost.com/project-gallery), [construct-ed.org](https://construct-ed.org/).

| Hal | PRD | Hasil cek 20 Des | Dampak |
|---|---|---|---|
| Deadline | 28 Des 23:45 CST = 29 Des 12:45 WIB | **Sama**: "Dec 28, 2026 @ 11:45pm CST" | Target submit 28 Des malam WIB tetap |
| Hadiah | $250 / $150 / $100 | Sama ($500 total) | – |
| Peserta | ~467 | **442** di halaman utama | Angka bergerak, tidak penting |
| Juri | 4 nama (termasuk Prachi Khanna) | Halaman utama hanya menampilkan **3**: Premsankar Alwarsamy (Docusign), Anshul Sharma (BMS), Abhay Mishra (Emulated) | Tetap tulis untuk juri generalis |
| Kriteria | 30/25/25/20 | Sama | – |
| Wajib | Write-up saja | Sama. Track App/Software: repo, link prototype, video **opsional** | – |
| Kelayakan | Siapa pun boleh | FAQ resmi: "Anyone is eligible… despite the 'Students Only' listing", termasuk peserta internasional | – |
| AI / coding agent | Boleh, disarankan diungkapkan | Dikonfirmasi FAQ + jawaban manajer Sanah Rajesh di topik "doubt": Claude Code disebut eksplisit, pengungkapan tidak memengaruhi nilai | Ungkapkan di write-up |
| Proyek lama | Boleh | Rules: boleh, asal submit sebelum deadline dengan write-up | – |
| Hadiah ke Indonesia | PayPal/transfer | Topik forum "Prize payment for a winner based in Indonesia?": penyelenggara menjawab **PayPal bisa**. Pajak/jadwal bayar tidak dijawab | Info untuk pemilik |
| Galeri | Belum dibuka | **Masih belum dibuka** ("haven't published this gallery yet") | Cek lagi 26–27 Des |
| Bahasa / aksen video | Belum dicek | Rules, FAQ, dan forum **tidak menyebut** bahasa atau aksen | Video bahasa Inggris dengan aksen apa pun aman; tambahkan subtitle |
| Penyelenggara | LeapOn (LeapOnSAT) | construct-ed.org: Shaadana Rajesh & Sanah Rajesh, pendiri **LeapOnward** (inisiatif di bawah LeapOn). Minat: knowledge gaps, cognitive load, emotion in learning, "judgement-free learning". Slogan "Build beyond the right answer." | Nada non-menghakimi di PRD 6.4 tepat sasaran |
| Halaman rules | – | Sangat tipis: hanya deadline, proyek lama, hadiah | Tidak ada aturan lisensi/IP khusus |

Forum: 8 topik, hampir semua soal kelayakan non-mahasiswa dan cara bayar hadiah. Tidak ada pertanyaan teknis atau soal video.

**Chomp** ([halaman Colosseum](https://colosseum.com/projects/explore/chomp)): dikonfirmasi Juara 3 Consumer Apps di Colosseum Renaissance; mekanik dua lapis = jawaban sendiri + tebakan jawaban orang lain. **Angka $15K tidak tertulis di halaman itu**, jadi jangan sebut nominalnya di write-up; cukup "3rd place, Consumer Apps".

---

## 2. Rujukan miskonsepsi (terverifikasi)

Kolom "Cara verifikasi" = halaman yang benar-benar dibuka. DOI hanya dicantumkan bila terlihat di halaman yang dibuka.

| # | Rujukan | Cara verifikasi | Dipakai untuk |
|---|---|---|---|
| R1 | Tversky, A., & Kahneman, D. (1974). Judgment under uncertainty: Heuristics and biases. *Science, 185*(4157), 1124–1131. doi:10.1126/science.185.4157.1124 | [PubMed 17835457](https://pubmed.ncbi.nlm.nih.gov/17835457/) + [PDF](https://sites.stat.washington.edu/peter/498.Sp16/Tversky.pdf): memuat "Chance is commonly viewed as a self-correcting process", soal rumah sakit, "prior probabilities were effectively ignored", urutan koin H-T-H-T-T-H vs H-H-H-T-T-T | Gambler's fallacy, representativeness, law of small numbers, base-rate neglect |
| R2 | Kahneman, D., & Tversky, A. (1972). Subjective probability: A judgment of representativeness. *Cognitive Psychology, 3*(3), 430–454. doi:10.1016/0010-0285(72)90016-3 | [PDF UCSD](https://pages.ucsd.edu/~mckenzie/Kahneman&Tversky1972CogPsych.pdf) (memuat soal rumah sakit 45 vs 15 bayi dan soal urutan kelahiran) + [CNR](https://chloe.cnr.it/s/DHeLO/resource/15824.txt) untuk DOI | Representativeness, law of small numbers |
| R3 | Tversky, A., & Kahneman, D. (1971). Belief in the law of small numbers. *Psychological Bulletin*. Dicetak ulang sebagai Bab 2 dalam Kahneman, Slovic & Tversky (Eds.), *Judgment under Uncertainty* (1982), CUP, hlm. 23–31, doi:10.1017/CBO9780511809477.003 | [Cambridge](https://www.cambridge.org/core/product/identifier/CBO9780511809477A012/type/BOOK_PART) (bab cetak ulang). Halaman jurnal asli tidak bisa dibuka | Law of small numbers. **Kutip versi bab buku** (yang terverifikasi) |
| R4 | Tversky, A., & Kahneman, D. (1983). Extensional versus intuitive reasoning: The conjunction fallacy in probability judgment. *Psychological Review, 90*(4), 293–315. | [PDF UCSD](https://pages.ucsd.edu/~mckenzie/TverskyKahneman1983PsychRev.pdf) (judul, jurnal, vol 90 no 4, mulai hlm 293, soal Linda) | Conjunction fallacy |
| R5 | Lecoutre, M.-P. (1992). Cognitive models and problem spaces in "purely random" situations. *Educational Studies in Mathematics, 23*, 557–568. | Dikutip lengkap di R7 (PMC) + abstrak di [CAUSEweb](https://causeweb.org/cause/node/4933) (studi >600 subjek, model "equiprobable by nature"). Halaman Springer tidak terbuka | Equiprobability bias |
| R6 | Fischbein, E., & Schnarch, D. (1997). The evolution with age of probabilistic, intuitively based misconceptions. *Journal for Research in Mathematics Education, 28*(1), 96–105. | [NCTM](https://www.nctm.org/Publications/journal-for-research-in-mathematics-education/1997/Vol28/Issue1/The-Evolution-With-Age-of-Probabilistic,-Intuitively-Based-Misconceptions/) + [PDF](https://wwwg.uni-klu.ac.at/stochastik.schule/IEJME_FINAL_IEJME_FINAL/P05/Fischbein_Schnarch_1997.pdf) | Bukti miskonsepsi bertahan sampai dewasa: negative recency & representativeness turun dengan usia, conjunction fallacy kuat sampai kelas 9, efek ukuran sampel **naik** dengan usia, soal dua dadu stabil. Bagus untuk bagian Masalah (30%) |
| R7 | Gauvrit, N., & Morsanyi, K. (2014). The equiprobability bias from a mathematical and psychological perspective. *Advances in Cognitive Psychology, 10*(4), 119–130. doi:10.5709/acp-0163-9 | [PMC4310748](https://pmc.ncbi.nlm.nih.gov/articles/PMC4310748/) | Definisi: "a tendency to believe that every process in which randomness is involved corresponds to a fair distribution" |
| R8 | Bar-Hillel, M. (1980). The base-rate fallacy in probability judgments. *Acta Psychologica, 44*, 211–233. | [CAUSEweb](https://causeweb.org/cause/node/5317) | Base-rate neglect |
| R9 | Gigerenzer, G., & Hoffrage, U. (1995). How to improve Bayesian reasoning without instruction: Frequency formats. *Psychological Review, 102*(4), 684–704. | [PDF UCSD](https://pages.ucsd.edu/~scoulson/203/GG_How_1995.pdf): format frekuensi alami menaikkan jawaban Bayesian sampai 50% vs 16–28% | Dasar simulasi icon array 1.000 titik (base-rate) |

### Tes diagnostik dua dan tiga tingkat

| # | Rujukan | Cara verifikasi | Isi yang dipakai |
|---|---|---|---|
| D1 | Treagust, D. F. (1988). Development and use of diagnostic tests to evaluate students' misconceptions in science. *International Journal of Science Education, 10*(2), 159–169. doi:10.1080/0950069880100204 | [Scilit](https://scilit.com/publications/6eeddb427db011862e76ba02ddf0d306) | Asal tes dua tingkat (jawaban + alasan) |
| D2 | Peşman, H., & Eryılmaz, A. (2010). Development of a three-tier test to assess misconceptions about simple electric circuits. *The Journal of Educational Research, 103*(3), 208–222. doi:10.1080/00220670903383002 | [METU Avesis](https://avesis.metu.edu.tr/yayin/9f2a134c-4ca8-4222-9562-3b9e8427a923/development-of-a-three-tier-test-to-assess-misconceptions-about-simple-electric-circuits) | Tes tiga tingkat (jawaban, alasan, keyakinan) |
| D3 | Peşman, H. (2005). *Development of a three-tier test to assess ninth grade students' misconceptions about simple electric circuits* (Tesis master, METU). | [PDF METU](https://open.metu.edu.tr/bitstream/handle/11511/15572/index.pdf) | Aturan klasifikasi: miskonsepsi = pilihan miskonsepsi di tingkat 1–2 **dan yakin**; tidak yakin = kurang pengetahuan (lack of knowledge); juga konsep false positive (benar tanpa paham, 17,47%) dan false negative. **Ini mendukung langsung tabel 6.2 PRD** |
| D4 | Hasan, S., Bagayoko, D., & Kelley, E. L. (1999). Misconceptions and the Certainty of Response Index (CRI). *Physics Education, 34*(5), 294. doi:10.1088/0031-9120/34/5/304 | [IOP](https://iopscience.iop.org/article/10.1088/0031-9120/34/5/304) (abstrak) | Indeks keyakinan untuk memisahkan miskonsepsi dari belum tahu. Isi lengkap di balik paywall, jadi kutip hanya sebagai asal ide CRI |
| D5 | Kaltakci Gurel, D., Eryilmaz, A., & McDermott, L. C. (2015). A review and comparison of diagnostic instruments to identify students' misconceptions in science. *Eurasia J. Math. Sci. Tech. Ed., 11*(5), 989–1008. doi:10.12973/eurasia.2015.1369a | [EJMSTE](https://www.ejmste.com/article/a-review-and-comparison-of-diagnostic-instruments-to-identify-students-misconceptions-in-science-4429) | Tes bertingkat jarang dipakai (13% dari artikel yang ditinjau): argumen orisinalitas |

**Peta keluarga → rujukan untuk field `source` di items.json:**
gambler's fallacy → R1, R6 · representativeness → R2, R1 · equiprobability → R5, R7 · law of small numbers → R2, R3, R6 · base-rate neglect → R8, R1, R9 · conjunction fallacy → R4, R6.

**Catatan:** penulisan soal tetap sendiri. Soal rumah sakit, Linda, dan tes medis hanya jadi inspirasi struktur; konteks dan angka baru.

**Tidak terverifikasi, jangan dikutip:** angka halaman jurnal asli Tversky & Kahneman (1971) dan DOI Bar-Hillel (1980) serta Gigerenzer & Hoffrage (1995), karena tidak terlihat di halaman yang terbuka. Satu halaman (bohrium.com) memunculkan cek bot, jadi ditinggalkan.

---

## 3. Groq: model, batas, JSON

Sumber: [rate limits](https://console.groq.com/docs/rate-limits), [models](https://console.groq.com/docs/models.md), [structured outputs](https://console.groq.com/docs/structured-outputs.md), [deprecations](https://console.groq.com/docs/deprecations.md), [llms-full](https://console.groq.com/llms-full.txt). Dibaca 20 Des 2026.

**Perubahan penting:** model Llama yang umum dipakai tutorial (`llama-3.1-8b-instant`, `llama-3.3-70b-versatile`) **sudah dimatikan untuk tier free/developer sejak 16 Agu 2026**. Penggantinya keluarga `openai/gpt-oss-*`.

| Model | Status | Kecepatan | JSON schema strict | Batas dasar (RPM / RPD / TPM / TPD) |
|---|---|---|---|---|
| `openai/gpt-oss-20b` | Production | ~1000 tok/s | Ya | 10 / **100** / 8K / 200K |
| `openai/gpt-oss-120b` | Production | ~500 tok/s | Ya | 10 / **100** / 8K / 200K |
| `qwen/qwen3.8-27b` | Preview (bukan untuk produksi) | ~450 tok/s | Ya | 10 / **100** / 8K / 200K |

- Tabel batas di halaman diberi judul "Free Plan Limits / Developer Plan Limits" tapi teksnya bilang "base limits for the Developer plan". Angka pasti untuk akun pemilik ada di console Groq (Settings → Limits). **Anggap 100 permintaan per hari per model.**
- JSON: Structured Outputs `response_format: {type: "json_schema", json_schema: {strict: true, …}}` didukung gpt-oss-20b/120b dan qwen3.8-27b (constrained decoding; semua properti wajib `required`, `additionalProperties: false`). Tidak bisa digabung streaming atau tool use. Mode `json_object` tersedia di semua model.
- 429 memberi header `retry-after`; header `x-ratelimit-*` ada di setiap respons.
- Data: Groq secara default tidak menyimpan input/output inferensi; log sementara maks 30 hari untuk investigasi penyalahgunaan (bisa dimatikan di Data Controls). Halaman tidak menyebut aturan usia/pengguna anak; cek Terms of Use sebelum submit.

**Keputusan model:**
- `/api/explain`: `openai/gpt-oss-20b` dengan JSON schema strict, `reasoning_effort: "low"` (token penalaran ikut dihitung TPM 8K).
- `/api/tutor`: `openai/gpt-oss-20b`, teks biasa, maks ~200 token keluaran.
- Rantai cadangan saat 429/error: `gpt-oss-20b` → `gpt-oss-120b` → cadangan lokal (pesan "AI feedback is resting…"). Total ~200 panggilan/hari dari dua model production. qwen3.8-27b tidak dipakai karena berstatus preview.

**Risiko dari batas 100/hari dan mitigasinya:**
1. Juri mencoba bersamaan bisa menghabiskan kuota. Mitigasi: cache jawaban identik di memori function, rate limit per IP (PRD: 20/10 menit), batas 300 karakter, dan cadangan otomatis yang tetap terlihat rapi.
2. Evaluasi 36 penjelasan memakan ~36 permintaan. Jalankan eval di hari yang berbeda dari demo/rekam video, atau pakai kuota model kedua.
3. Rate limit in-memory di serverless hanya berlaku per instance (best-effort). Ditulis jujur di Method.

---

## 4. Nama "Thinkprint"

| Cek | Hasil |
|---|---|
| Produk edtech bernama Thinkprint | **Tidak ditemukan** (pencarian web "Thinkprint" + education/edtech/learning/students) |
| Nama mirip | **ThinPrint** (tanpa "k"): perusahaan software cetak jarak jauh, bidang berbeda. **MindPrint Learning**: edtech, nama berbeda |
| GitHub | 6 repo kecil bernama thinkprint/ThinkPrint (alat CAD, sistem cetak, aturan chat AI). Tidak ada yang edtech atau aktif besar |
| Domain | thinkprint.net.au terparkir (BuiltWith). thinkprint.com tidak bisa dicek dari sini (DNS diblokir di sandbox, fetch gagal). Tidak dibutuhkan karena kita pakai subdomain Vercel |

**Kesimpulan:** tidak ada bentrok berarti di edtech. Pemilik sudah memilih nama repo "Thinkprint", jadi nama dipertahankan.

---

## 5. Lisensi font

- Plus Jakarta Sans: SIL OFL 1.1, desain Gumpita Rahayu (Tokotype). [Fontsource](https://fontsource.org/fonts/plus-jakarta-sans/about)
- JetBrains Mono: SIL OFL 1.1. [Fontsource](https://fontsource.org/fonts/jetbrains-mono/about)
- Inter tidak dipakai (cukup Plus Jakarta Sans).

---

## 6. Izin terbaru dari pemilik (20 Des, 15:13 UTC)

- Repo GitHub boleh dibuat sendiri, nama persis **Thinkprint**.
- Commit + push berkala (tidak terlalu sering, tapi cukup banyak) dengan identitas **SannyDermawan** + `Co-Authored-By: Claude`.
- Deploy ke Vercel boleh langsung.
- Submit Devpost dilakukan pemilik; Claude hanya menyiapkan write-up dan materi.
