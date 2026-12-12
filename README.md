# Typ_Academy_Cole

Gratis Nederlandstalige typacademie gebouwd met React, Vite en Supabase.

## Lokaal starten
1. Installeer Node.js 20+.
2. Voer \`npm install\` uit.
3. Kopieer \`.env.example\` naar \`.env.local\` en vul je Supabase Project URL en publishable/anon key in.
4. Voer \`npm run dev\` uit.

Zonder Supabase-configuratie werken lessen en games in lokale oefenmodus. Online accounts en synchronisatie vereisen Supabase-configuratie.

## Supabase instellen
Voer \`supabase/schema.sql\` uit in de Supabase SQL Editor. Schakel Email-provider in bij Authentication. De SQL maakt profielen en voortgang aan en activeert Row Level Security met policies die iedere gebruiker beperken tot de eigen rijen.

Gebruik uitsluitend de publieke publishable/anon key in de frontend. Zet nooit een service_role-key in de website.

## GitHub Pages
De GitHub Actions workflow bouwt en publiceert automatisch bij iedere push naar \`main\`. Stel in GitHub bij Settings → Pages de bron in op **GitHub Actions**. Voor Supabase op GitHub Pages moeten de Vite-variabelen als build environment secrets beschikbaar zijn in de workflow.
