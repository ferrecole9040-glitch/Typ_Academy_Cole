# Type Academy Cole

Een interactieve typacademie met typelessen, vingerbegeleiding, typgames en persoonlijke voortgang.

## Online accounts instellen (eenmalig)

De website gebruikt Supabase voor registratie, inloggen en online opslag van voortgang. De code alleen kan geen Supabase-project voor je aanmaken: de eigenaar moet onderstaande stappen uitvoeren.

### 1. Maak of open een Supabase-project

1. Open https://supabase.com/dashboard.
2. Maak een project aan of open het project dat bij Type Academy Cole hoort.
3. Ga naar **Project Settings → API**.
4. Kopieer de **Project URL** en de **publishable key** (of de legacy **anon/public key**).
5. Gebruik nooit de `service_role`-key in een website.

### 2. Maak de databasetabellen aan

1. Open in Supabase **SQL Editor**.
2. Open in deze GitHub-repository het bestand [supabase/schema.sql](./supabase/schema.sql).
3. Kopieer de volledige inhoud en voer die één keer uit in de SQL Editor.
4. Controleer dat de tabellen `profiles`, `progress`, `lesson_participants` en `typing_streaks` zijn aangemaakt.

Het SQL-bestand bevat ook de beveiligingsregels (RLS) en functies voor streaks en de beheerteller.

### 3. Voeg de Supabase-gegevens toe aan GitHub Actions

1. Open de repository op GitHub.
2. Ga naar **Settings → Secrets and variables → Actions**.
3. Kies **New repository secret** en voeg deze twee secrets toe:
   - `VITE_SUPABASE_URL` — de Project URL uit Supabase.
   - `VITE_SUPABASE_ANON_KEY` — de publishable key of anon/public key uit Supabase.
4. Sla beide secrets op. Plak ze niet in de broncode of in openbare berichten.

De deploy-workflow controleert voortaan of beide waarden aanwezig zijn. Zonder die waarden stopt de build in plaats van een website zonder werkende online accounts te publiceren.

### 4. Stel e-mailbevestiging en toegestane URL's in

In Supabase **Authentication → URL Configuration**:
- **Site URL:** de huidige GitHub Pages-site: `https://ferrecole9040-glitch.github.io/Typ_Academy_Cole/`
- Voeg diezelfde URL toe aan **Redirect URLs**.

Als e-mailbevestiging is ingeschakeld, moet een nieuwe gebruiker eerst de bevestigingsmail openen voordat die kan inloggen. Controleer ook de e-mailtemplate en SMTP-instellingen als bevestigingsmails niet aankomen.

### 5. Publiceer en test

1. Ga naar GitHub **Actions**.
2. Start de workflow **Deploy Type_Academy_Cole** opnieuw via **Run workflow**, of maak een nieuwe commit.
3. Wacht tot zowel Build als Deploy groen zijn.
4. Open de website in een privévenster.
5. Maak een testaccount aan, bevestig de e-mail (indien gevraagd), log in, voltooi een les en meld je af en opnieuw aan.
6. Controleer of de voortgang na opnieuw inloggen nog aanwezig is.

## Belangrijk

- De website gebruikt de GitHub Pages-repositorynaam `Typ_Academy_Cole` als Vite-basispad. Als de repository later wordt hernoemd, moet dit pad ook worden aangepast.
- De openbare Supabase publishable/anon-key mag in de browser worden gebruikt; de `service_role`-key is geheim en mag nooit in GitHub Pages of frontendcode terechtkomen.
