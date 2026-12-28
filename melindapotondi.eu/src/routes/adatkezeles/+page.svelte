<script lang="ts">
	import LegalPage from '#lib/components/LegalPage.svelte';
</script>

<LegalPage title="Adatkezelési tájékoztató">
	<p>Hatályos: <mark>[HATÁLYBALÉPÉS DÁTUMA]</mark></p>

	<h2>1. Az adatkezelő</h2>
	<ul>
		<li>Név: <mark>[ELADÓ NEVE]</mark></li>
		<li>Székhely: <mark>[SZÉKHELY CÍME]</mark></li>
		<li>Adószám: <mark>[ADÓSZÁM]</mark></li>
		<li>E-mail: <mark>[KAPCSOLATTARTÓ E-MAIL-CÍM]</mark></li>
		<li>Telefon: <mark>[TELEFONSZÁM]</mark></li>
	</ul>
	<p>
		Az adatokat az Európai Unió általános adatvédelmi rendelete (GDPR) és az információs önrendelkezési
		jogról szóló 2011. évi CXII. törvény szerint kezeljük.
	</p>

	<h2>2. Milyen adatokat, miért és meddig kezelünk?</h2>
	<h3 class="text-xl">Rendelés és szállítás</h3>
	<ul>
		<li>
			Adatok: név, e-mail-cím, telefonszám, szállítási cím, választott csomagpont, a megrendelt termékek, a
			rendelés összege és állapota.
		</li>
		<li>Cél: a rendelés teljesítése, kiszállítása és a kapcsolattartás.</li>
		<li>Jogalap: a szerződés teljesítése (GDPR 6. cikk (1) bekezdés b) pont).</li>
		<li>Megőrzés: a szerződésből eredő igények elévüléséig, általában 5 évig.</li>
	</ul>
	<h3 class="text-xl">Félbehagyott rendelés</h3>
	<ul>
		<li>Adatok: a kosár tartalma és a pénztárnál már elmentett adatok, akkor is, ha a fizetés elmaradt.</li>
		<li>Cél: hogy a vásárló ott folytathassa, ahol abbahagyta.</li>
		<li>Jogalap: a szerződés megkötését megelőző lépések (GDPR 6. cikk (1) bekezdés b) pont).</li>
		<li>Megőrzés: <mark>[MEGŐRZÉSI IDŐ, PÉLDÁUL 30 NAP]</mark></li>
	</ul>
	<h3 class="text-xl">Számlázás</h3>
	<ul>
		<li>Adatok: számlázási név, cégnév, cím, a vásárlás tételei és összege.</li>
		<li>Cél és jogalap: jogi kötelezettség teljesítése (GDPR 6. cikk (1) bekezdés c) pont).</li>
		<li>Megőrzés: a számviteli törvény szerint legalább 8 évig.</li>
	</ul>
	<h3 class="text-xl">Fizetés</h3>
	<ul>
		<li>
			Adatok: a fizetés azonosítója, összege és eredménye. A kártyaadatokat a vásárló a Barion oldalán
			adja meg, azokat mi nem látjuk és nem tároljuk.
		</li>
		<li>Cél: a fizetés lebonyolítása és a rendeléshez rendelése.</li>
		<li>Jogalap: a szerződés teljesítése (GDPR 6. cikk (1) bekezdés b) pont).</li>
		<li>Megőrzés: a rendelés adataival együtt.</li>
	</ul>
	<h3 class="text-xl">Megkeresés, panasz, elállás</h3>
	<ul>
		<li>Adatok: név, elérhetőség, az üzenet tartalma.</li>
		<li>
			Jogalap: panasz és elállás esetén jogi kötelezettség, egyéb megkeresésnél a válaszadáshoz fűződő jogos
			érdek (GDPR 6. cikk (1) bekezdés c) és f) pont).
		</li>
		<li>Megőrzés: panasz esetén 3 évig, egyéb megkeresésnél az ügy lezárásáig.</li>
	</ul>
	<p>
		A rendeléshez kért adatok megadása szükséges, nélkülük nem tudjuk teljesíteni a rendelést.
		Automatizált döntéshozatalt és profilalkotást nem végzünk.
	</p>

	<h2>3. Kik kapják meg az adatokat?</h2>
	<p>Az adatokat csak a lent felsorolt célokra, a szükséges mértékben adjuk át:</p>
	<ul>
		<li>
			<strong>Tárhely és szerver:</strong> <mark>[TÁRHELYSZOLGÁLTATÓ NEVE, CÍME]</mark>. A webshop minden
			adatát tárolja, adatfeldolgozóként.
		</li>
		<li>
			<strong>Fizetés:</strong> Barion Payment Zrt. (<mark>[SZÉKHELY ELLENŐRZENDŐ]</mark>). Megkapja a vásárló
			nevét, e-mail-címét, a rendelés számát, tételeit és összegét. A fizetési adatokat önálló
			adatkezelőként, a saját adatkezelési tájékoztatója szerint kezeli:
			<a href="https://www.barion.com/hu/" rel="noreferrer">barion.com</a>.
		</li>
		<li>
			<strong>Csomagautomata és átvételi pont:</strong> Foxpost / Packeta
			(<mark>[SZERZŐDÖTT CÉG NEVE, CÍME]</mark>). Megkapja a nevet, telefonszámot, e-mail-címet és a
			választott csomagpontot.
		</li>
		<li>
			<strong>Házhozszállítás:</strong> <mark>[FUTÁRSZOLGÁLAT NEVE, CÍME]</mark>. Megkapja a nevet,
			telefonszámot, e-mail-címet és a szállítási címet.
		</li>
		<li><strong>Számlázás és könyvelés:</strong> <mark>[SZÁMLÁZÓPROGRAM ÉS KÖNYVELŐ NEVE, CÍME]</mark>.</li>
		<li><strong>E-mail-küldés:</strong> <mark>[E-MAIL-SZOLGÁLTATÓ NEVE, CÍME]</mark>.</li>
		<li>
			<strong>Betűtípusok:</strong> az oldal a betűtípusokat a Google szervereiről tölti be, ezért a Google
			(Google Ireland Ltd.) megkapja a látogató IP-címét és a böngészője adatait.
		</li>
	</ul>
	<p>
		Az adatokat hatóságnak csak jogszabályi kötelezettség esetén adjuk át. Az Európai Gazdasági Térségen
		kívülre: <mark>[TÖRTÉNIK-E ADATTOVÁBBÍTÁS, ÉS MILYEN GARANCIÁVAL]</mark>.
	</p>

	<h2>4. Sütik (cookie-k)</h2>
	<p>
		A webshop csak a működéshez feltétlenül szükséges sütiket használja, ezért ezekhez nem kérünk
		hozzájárulást. Statisztikai vagy hirdetési sütit nem használunk.
	</p>
	<ul>
		<li><strong>vendure_token:</strong> a kosarat köti a böngészőhöz. Legfeljebb 1 évig él.</li>
		<li>
			<strong>barion_payment:</strong> a megkezdett fizetés azonosítója, hogy ne lehessen véletlenül kétszer
			fizetni. Legfeljebb 7 napig él.
		</li>
	</ul>
	<p>A Barion fizetési oldala saját sütiket használhat, a saját tájékoztatója szerint.</p>

	<h2>5. Adatbiztonság</h2>
	<p>
		Az oldal titkosított (HTTPS) kapcsolaton érhető el. Az adatokhoz csak az fér hozzá, akinek a rendelés
		teljesítéséhez szüksége van rá.
	</p>

	<h2>6. A vásárló jogai</h2>
	<p>A fenti e-mail-címen bárki kérheti:</p>
	<ul>
		<li>hogy tájékoztassuk a kezelt adatairól, és másolatot kapjon róluk;</li>
		<li>a pontatlan adatok helyesbítését;</li>
		<li>az adatai törlését, ha a megőrzésüket jogszabály nem írja elő;</li>
		<li>az adatkezelés korlátozását;</li>
		<li>az általa megadott adatok géppel olvasható formában való átadását;</li>
		<li>és tiltakozhat a jogos érdeken alapuló adatkezelés ellen.</li>
	</ul>
	<p>A kérésre indokolatlan késedelem nélkül, legkésőbb egy hónapon belül válaszolunk.</p>

	<h2>7. Jogorvoslat</h2>
	<p>
		Kérjük, panasz esetén először nekünk írj. Panaszt lehet tenni a Nemzeti Adatvédelmi és
		Információszabadság Hatóságnál is (NAIH, 1055 Budapest, Falk Miksa utca 9–11.,
		<a href="https://www.naih.hu" rel="noreferrer">naih.hu</a>), vagy bírósághoz lehet fordulni, a lakóhely
		szerint illetékes törvényszéknél is.
	</p>

	<p>
		A vásárlás feltételeiről az <a href="/aszf">Általános Szerződési Feltételek</a> szólnak.
	</p>
</LegalPage>
