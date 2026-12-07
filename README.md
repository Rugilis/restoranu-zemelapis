# Prie stalo

Vilniaus centro restoranų žemėlapis. Vietų galima ieškoti pagal pavadinimą, gatvę ar virtuvę, filtruoti pagal virtuvę ir išsaugoti naršyklėje. Kiekviena kortelė turi maršruto nuorodą.

## Svetainė

[Atidaryti „Prie stalo“ žemėlapį](https://prie-stalo-vilnius.matuuunej.chatgpt.site)

Svetainė vieša ir veikia be prisijungimo.

## Paleidimas

```sh
python3 -m http.server 8000
```

Atverk http://localhost:8000. Projektą galima talpinti kaip statinę svetainę. Žemėlapio bibliotekai ir žemėlapio sluoksniui reikalingas interneto ryšys.

## Duomenys

`restaurants.json` yra Vilniaus centro „OpenStreetMap“ restoranų duomenų kopija. Joje yra pavadinimai, koordinatės ir, kai šaltinyje pateikti, adresai bei virtuvių tipai. Duomenys atnaujinami pakeičiant JSON failą.

© „OpenStreetMap“ bendradarbiai. Restoranų duomenims taikoma [ODbL licencija](https://www.openstreetmap.org/copyright). Žemėlapis naudoja [Leaflet](https://leafletjs.com/) ir „OpenStreetMap“ žemėlapio sluoksnį.
