# Prie stalo

Vilniaus centro restoranų žemėlapis. Vietų galima ieškoti pagal pavadinimą, gatvę ar virtuvę, filtruoti pagal virtuvę ir išsaugoti naršyklėje. Kiekviena kortelė turi maršruto nuorodą.

## Peržiūra

[Atidaryti „Prie stalo“ žemėlapį](https://5ccb4bcdeb088191996d15947b41cf3f--3000--preview.chatgpt.site/)

Peržiūra veikia, kol paleista „Codex Cloud“ aplinka. Jai atidaryti prisijunk prie šio pokalbio „ChatGPT“ paskyros.

## Paleidimas

```sh
python3 -m http.server 8000
```

Atverk http://localhost:8000. Projektą galima talpinti kaip statinę svetainę. Žemėlapio bibliotekai ir žemėlapio sluoksniui reikalingas interneto ryšys.

## Duomenys

`restaurants.json` yra Vilniaus centro „OpenStreetMap“ restoranų duomenų kopija. Joje yra pavadinimai, koordinatės ir, kai šaltinyje pateikti, adresai bei virtuvių tipai. Duomenys atnaujinami pakeičiant JSON failą.

© „OpenStreetMap“ bendradarbiai. Restoranų duomenims taikoma [ODbL licencija](https://www.openstreetmap.org/copyright). Žemėlapis naudoja [Leaflet](https://leafletjs.com/) ir „OpenStreetMap“ žemėlapio sluoksnį.
