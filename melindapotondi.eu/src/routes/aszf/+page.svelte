<script lang="ts">
	import LegalPage from '#lib/components/LegalPage.svelte';
</script>

<LegalPage title="Általános Szerződési Feltételek">
	<p>Hatályos: <mark>[HATÁLYBALÉPÉS DÁTUMA]</mark></p>

	<h2>1. Az eladó</h2>
	<ul>
		<li>Név: <mark>[ELADÓ NEVE]</mark></li>
		<li>Székhely: <mark>[SZÉKHELY CÍME]</mark></li>
		<li>Adószám: <mark>[ADÓSZÁM]</mark></li>
		<li>Nyilvántartási szám: <mark>[NYILVÁNTARTÁSI VAGY CÉGJEGYZÉKSZÁM]</mark></li>
		<li>Nyilvántartásba vevő hatóság: <mark>[HATÓSÁG VAGY CÉGBÍRÓSÁG NEVE]</mark></li>
		<li>E-mail: <mark>[KAPCSOLATTARTÓ E-MAIL-CÍM]</mark></li>
		<li>Telefon: <mark>[TELEFONSZÁM]</mark></li>
		<li>Tárhelyszolgáltató: <mark>[TÁRHELYSZOLGÁLTATÓ NEVE, CÍME, E-MAIL-CÍME]</mark></li>
	</ul>

	<h2>2. Mire vonatkoznak a feltételek?</h2>
	<p>
		A feltételek a webshopban leadott rendelésekre vonatkoznak, az eladó és a vásárló között. A
		szerződés nyelve magyar. A rendelés távollévők között, elektronikus úton kötött szerződés, amely
		nem minősül írásbeli szerződésnek. Az eladó a rendelés adatait megőrzi, a vásárló kérésére
		elérhetővé teszi. Magatartási kódexnek az eladó nem vetette alá magát.
	</p>

	<h2>3. Termékek és árak</h2>
	<p>
		A termékek kézzel készült kerámiák. A kézi készítés miatt a méretben, színben és mázban a fotókhoz
		képest kisebb eltérés lehet. A termékek lényeges tulajdonságai a termékoldalon olvashatók.
	</p>
	<p>
		Az árak forintban értendő, fizetendő végösszegek. Áfa: <mark>[ALANYI ADÓMENTES / AZ ÁRAK AZ ÁFÁT
		TARTALMAZZÁK]</mark>. A szállítási költséget a pénztár a rendelés elküldése előtt külön kiírja.
	</p>
	<p>
		Ha egy termék ára nyilvánvalóan hibás (például 0 Ft), az eladó nem köteles azon az áron eladni.
		Ilyenkor a helyes árat ajánlja fel, a vásárló pedig elállhat a rendeléstől.
	</p>

	<h2>4. A rendelés menete</h2>
	<ul>
		<li>A vásárló a kiválasztott termékeket a kosárba teszi. A kosár tartalma bármikor módosítható.</li>
		<li>
			A pénztárnál megadja az adatait, és szállítási módot választ. Az adatokat a fizetés előtt
			ellenőrizheti és javíthatja.
		</li>
		<li>A „Fizetés Barionnal” gombbal fizetési kötelezettséggel járó rendelést ad le.</li>
		<li>
			Sikeres fizetés után a rendelést az eladó e-mailben, késedelem nélkül, legkésőbb 48 órán belül
			visszaigazolja. A szerződés ezzel jön létre. Ha a visszaigazolás nem érkezik meg időben, a vásárló
			mentesül az ajánlati kötöttség alól.
		</li>
	</ul>
	<p>
		Ha az eladó a rendelést nem tudja teljesíteni, erről haladéktalanul értesíti a vásárlót, és a
		kifizetett összeget legkésőbb 14 napon belül visszafizeti.
	</p>

	<h2>5. Fizetés</h2>
	<p>
		Fizetni bankkártyával, a Barion rendszerén keresztül lehet. A kártyaadatokat a vásárló a Barion
		oldalán adja meg, azok az eladóhoz nem jutnak el. A számlát az eladó
		<mark>[ELEKTRONIKUSAN, E-MAILBEN / PAPÍRON, A CSOMAGBAN]</mark> küldi el.
	</p>

	<h2>6. Szállítás</h2>
	<ul>
		<li>Az eladó Magyarországra szállít.</li>
		<li>
			Választható: átvétel Foxpost csomagautomatában vagy Packeta átvételi ponton, illetve házhozszállítás
			futárral (<mark>[FUTÁRSZOLGÁLAT NEVE]</mark>).
		</li>
		<li>Az aktuális szállítási díjak a pénztárnál láthatók.</li>
		<li>
			Várható szállítási idő: <mark>[X–Y]</mark> munkanap a visszaigazolástól. Eltérő megállapodás hiányában
			az eladó legkésőbb 30 napon belül teljesít.
		</li>
	</ul>
	<p>
		A kárveszély akkor száll át a vásárlóra, amikor ő vagy az általa megjelölt személy a csomagot átveszi.
		Kérjük, a csomagot átvételkor nézd meg, és ha sérült, készíts róla fotót, és mielőbb írj nekünk. Ez
		a kérés a vásárló törvényes jogait nem korlátozza.
	</p>

	<h2 id="elallas">7. Elállási jog (14 nap)</h2>
	<p>
		A fogyasztó a termék átvételétől számított 14 napon belül indokolás nélkül elállhat a szerződéstől.
		Ha egy rendelés több csomagban érkezik, a határidő az utolsó csomag átvételétől számít. Az elállási
		jog a szerződéskötés és az átvétel közötti időben is gyakorolható.
	</p>
	<p>
		Az elálláshoz elég egy egyértelmű nyilatkozat a fenti e-mail-címre vagy postacímre, például az alábbi
		mintával. A határidő megtartott, ha a nyilatkozatot a 14 nap lejárta előtt elküldik.
	</p>
	<ul>
		<li>
			A terméket a nyilatkozat elküldésétől számított 14 napon belül vissza kell küldeni ide:
			<mark>[VISSZAKÜLDÉSI CÍM]</mark>. A visszaküldés költségét a vásárló viseli.
		</li>
		<li>
			Az eladó a nyilatkozat kézhezvételétől számított 14 napon belül visszafizeti a termék árát és az
			eredeti szállítási díjat, legfeljebb a legolcsóbb felkínált szállítási mód díját. A visszafizetés az
			eredeti fizetési móddal történik.
		</li>
		<li>
			Az eladó a visszafizetést visszatarthatja, amíg a terméket vissza nem kapta, vagy a vásárló nem
			igazolta, hogy visszaküldte.
		</li>
		<li>
			A vásárló csak azért az értékcsökkenésért felel, amely a termék jellegének, tulajdonságainak és
			működésének megállapításához szükséges használaton túli használatból ered.
		</li>
	</ul>
	<p>
		Nem illeti meg az elállási jog a fogyasztót olyan termék esetén, amelyet a kérésére, egyedi utasítása
		alapján készítettek, vagy amelyet egyértelműen a személyére szabtak.
	</p>
	<div class="rounded-2xl bg-sand p-4">
		<p class="font-bold">Elállási nyilatkozatminta</p>
		<p class="mt-2">
			Címzett: <mark>[ELADÓ NEVE, CÍME, E-MAIL-CÍME]</mark><br />
			Alulírott kijelentem, hogy gyakorlom elállási jogomat az alábbi termék(ek) adásvételére irányuló szerződés
			tekintetében: …<br />
			Szerződéskötés időpontja / átvétel időpontja: …<br />
			Rendelésszám: …<br />
			A fogyasztó neve és címe: …<br />
			Kelt: …<br />
			Aláírás (csak papíron tett nyilatkozat esetén): …
		</p>
	</div>

	<h2>8. Hibás termék: szavatosság</h2>
	<p>
		<strong>Kellékszavatosság.</strong> Hibás teljesítés esetén a vásárló elsősorban kijavítást vagy kicserélést
		kérhet. Ha ez nem lehetséges, vagy aránytalan többletköltséggel járna, árleszállítást kérhet, vagy elállhat
		a szerződéstől; jelentéktelen hiba miatt elállásnak nincs helye. Fogyasztó a jogait az átvételtől számított
		2 éven belül érvényesítheti, a hibát a felfedezése után késedelem nélkül közölnie kell. Az átvételtől számított
		1 éven belül felismert hibáról vélelmezni kell, hogy már az átvételkor megvolt.
	</p>
	<p>
		<strong>Termékszavatosság.</strong> A termék hibája esetén a fogyasztó a gyártótól is kérheti a kijavítást
		vagy a kicserélést, a gyártó általi forgalomba hozataltól számított 2 éven belül. Ugyanazon hiba miatt kellékszavatossági
		és termékszavatossági igény egyszerre nem érvényesíthető.
	</p>
	<p>
		<strong>Jótállás.</strong>
		<mark>[AZ ELADÓ VÁLLAL-E JÓTÁLLÁST, ÉS VONATKOZIK-E A TERMÉKEKRE KÖTELEZŐ JÓTÁLLÁS]</mark>
	</p>

	<h2>9. Panaszkezelés</h2>
	<p>
		Panaszt a fenti e-mail-címen vagy postacímen lehet tenni. Az eladó az írásbeli panaszra 30 napon belül
		írásban, érdemben válaszol, és ha elutasítja, azt megindokolja. A panaszt és a választ 3 évig megőrzi.
	</p>
	<p>Ha a vita nem rendeződik, a fogyasztó ezekhez fordulhat:</p>
	<ul>
		<li>
			a lakóhelye vagy az eladó székhelye szerint illetékes békéltető testülethez; az eladó székhelye
			szerint: <mark>[ILLETÉKES BÉKÉLTETŐ TESTÜLET NEVE, CÍME, ELÉRHETŐSÉGE]</mark>;
		</li>
		<li>a fogyasztóvédelmi hatósághoz (a területileg illetékes kormányhivatalhoz);</li>
		<li>bírósághoz.</li>
	</ul>
	<p>Az eladó a békéltető testületi eljárásban köteles együttműködni.</p>

	<h2>10. Egyéb</h2>
	<p>
		A webshop képei és szövegei szerzői jogi védelem alatt állnak. A feltételeket az eladó módosíthatja, a
		módosítás a már leadott rendelésekre nem vonatkozik. A személyes adatok kezeléséről az
		<a href="/adatkezeles">Adatkezelési tájékoztató</a> szól.
	</p>
	<p>
		Az itt nem szabályozott kérdésekben a magyar jog irányadó, különösen a Polgári Törvénykönyv (2013. évi V.
		törvény), a fogyasztó és a vállalkozás közötti szerződések részletes szabályairól szóló 45/2014. (II.
		26.) Korm. rendelet, a fogyasztóvédelemről szóló 1997. évi CLV. törvény és az elektronikus
		kereskedelmi szolgáltatásokról szóló 2001. évi CVIII. törvény.
	</p>
</LegalPage>
