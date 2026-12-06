# Holiday & Break Planner

Aplicație web dezvoltată în React pentru planificarea concediilor și identificarea punților de zile libere, folosind datele oficiale despre sărbătorile legale din Nager.Date API.

## Funcționalități

- **Sărbători legale pe țară și an:** Încărcare dinamică a țărilor și sărbătorilor publice prin Nager.Date API.
- **Calendar anual:** Vizualizare pe 12 luni cu evidențierea weekend-urilor, sărbătorilor legale, zilelor de concediu și a secvențelor legate de zile libere.
- **Gestionare concedii:** Adăugare, editare și ștergere de zile de concediu, salvate persistent în `localStorage`.
- **Analiză punți și secvențe:** Detectarea automată a blocurilor consecutive de zile libere (weekend + sărbători + concediu).
- **Navigație multi-pagină:** Separarea vizualizărilor (Planner, Sărbători, Punți) folosind React Router.

## Tehnologii utilizate

- React + Vite
- React Router
- Nager.Date Public Holidays API
- `localStorage` pentru persistența datelor

## Instalare și rulare locală

```bash
git clone [https://github.com/](https://github.com/Axeswich/holiday-planner.git)
cd <holiday-planner>
npm install
npm run dev