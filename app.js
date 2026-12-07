const search = document.querySelector('#search')
const cuisine = document.querySelector('#cuisine')
const favorites = document.querySelector('#favorites')
const results = document.querySelector('#results')
const status = document.querySelector('#status')
const reset = document.querySelector('#reset')
const mapMessage = document.querySelector('#map-message')
const storageKey = 'prie-stalo-favorites'
const cuisineLabels = {
  burger: 'Mėsainiai', chinese: 'Kiniška', french: 'Prancūziška',
  georgian: 'Sakartvelo', indian: 'Indiška', international: 'Tarptautinė',
  italian: 'Itališka', japanese: 'Japoniška', kebab: 'Kebabai',
  lithuanian: 'Lietuviška', pizza: 'Pica', regional: 'Regioninė',
  sushi: 'Sušiai', thai: 'Tailandietiška', vietnamese: 'Vietnamietiška',
}
const cuisineName = value => cuisineLabels[value] ?? value.replaceAll('_', ' ')
const normalize = value => value.toLocaleLowerCase('lt').normalize('NFD').replace(/\p{M}/gu, '')
let saved = new Set()

try {
  const values = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
  if (Array.isArray(values)) saved = new Set(values)
} catch {
  // The app remains usable when storage is disabled.
}

let map, markerLayer, pin
const markers = new Map()
const center = [54.687, 25.284]

if (window.L) {
  map = L.map('map', { scrollWheelZoom: false }).setView(center, 14)
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).on('tileerror', () => {
    mapMessage.hidden = false
    mapMessage.textContent = 'Nepavyko įkelti dalies žemėlapio.'
  }).on('loading', () => { mapMessage.hidden = true }).addTo(map)
  markerLayer = L.layerGroup().addTo(map)
  pin = L.divIcon({ className: 'marker', html: '', iconSize: [22, 22], iconAnchor: [11, 11], popupAnchor: [0, -11] })
} else {
  mapMessage.hidden = false
  mapMessage.textContent = 'Žemėlapis nepasiekiamas. Restoranų ieškok sąraše.'
}

function directions(place) {
  return `https://www.google.com/maps/dir/?api=1&destination=${place.lat}%2C${place.lon}`
}

function routeLink(place) {
  const link = document.createElement('a')
  link.href = directions(place)
  link.target = '_blank'
  link.rel = 'noopener'
  link.textContent = 'Maršrutas'
  return link
}

function toggleSaved(id) {
  if (saved.has(id)) saved.delete(id)
  else saved.add(id)
  try {
    localStorage.setItem(storageKey, JSON.stringify([...saved]))
  } catch {
    // Keep this session's selection in memory.
  }
}

function addPlace(place) {
  const row = document.createElement('li')
  const info = document.createElement('div')
  info.className = 'place'

  const title = document.createElement(map ? 'button' : 'strong')
  title.textContent = place.name
  if (map) {
    title.type = 'button'
    title.addEventListener('click', () => {
      if (matchMedia('(max-width: 700px)').matches) {
        document.querySelector('.map-panel').scrollIntoView({ block: 'center' })
      }
      map.setView([place.lat, place.lon], 17)
      markers.get(place.id).openPopup()
    })
  }
  info.append(title)

  const details = [place.cuisine.map(cuisineName).join(', '), place.address].filter(Boolean)
  if (details.length) {
    const subtitle = document.createElement('p')
    subtitle.textContent = details.join(' · ')
    info.append(subtitle)
  }
  info.append(routeLink(place))

  const save = document.createElement('button')
  save.type = 'button'
  save.className = 'save'
  save.setAttribute('aria-label', `Išsaugoti restoraną „${place.name}“`)
  function updateSave() {
    save.textContent = saved.has(place.id) ? '♥' : '♡'
    save.setAttribute('aria-pressed', String(saved.has(place.id)))
  }
  updateSave()
  save.addEventListener('click', () => {
    toggleSaved(place.id)
    if (favorites.getAttribute('aria-pressed') === 'true') {
      render()
      favorites.focus()
    } else updateSave()
  })

  row.append(info, save)
  results.append(row)

  if (map) {
    const popup = document.createElement('div')
    const name = document.createElement('strong')
    name.textContent = place.name
    popup.append(name, document.createElement('br'), routeLink(place))
    const marker = L.marker([place.lat, place.lon], {
      icon: pin, alt: place.name, title: place.name,
    }).bindPopup(popup).addTo(markerLayer)
    markers.set(place.id, marker)
  }
}

let places = []

function render() {
  const query = normalize(search.value.trim())
  const onlySaved = favorites.getAttribute('aria-pressed') === 'true'
  const visible = places.filter(place =>
    (!onlySaved || saved.has(place.id)) &&
    (!cuisine.value || place.cuisine.includes(cuisine.value)) &&
    place.searchText.includes(query),
  )
  results.replaceChildren()
  markerLayer?.clearLayers()
  markers.clear()
  visible.forEach(addPlace)
  status.textContent = visible.length ? `Rasta restoranų · ${visible.length}` : 'Restoranų nerasta.'
  reset.hidden = !map || !visible.length
}

function fitMap() {
  const bounds = L.latLngBounds([...markers.values()].map(marker => marker.getLatLng()))
  if (bounds.isValid()) map.fitBounds(bounds, { padding: [28, 28], maxZoom: 16 })
}

async function start() {
  try {
    const response = await fetch('./restaurants.json')
    if (!response.ok) throw new Error('Restaurant data unavailable')
    places = (await response.json()).map(place => ({
      ...place,
      searchText: normalize([place.name, place.address, ...place.cuisine, ...place.cuisine.map(cuisineName)].join(' ')),
    })).sort((a, b) => a.name.localeCompare(b.name, 'lt'))
  } catch {
    status.textContent = 'Nepavyko įkelti restoranų sąrašo. Atnaujink puslapį.'
    return
  }

  const cuisines = new Set(places.flatMap(place => place.cuisine))
  for (const value of [...cuisines].sort((a, b) => cuisineName(a).localeCompare(cuisineName(b), 'lt'))) {
    cuisine.add(new Option(cuisineName(value), value))
  }
  search.addEventListener('input', render)
  cuisine.addEventListener('change', render)
  favorites.addEventListener('click', () => {
    const active = favorites.getAttribute('aria-pressed') === 'true'
    favorites.setAttribute('aria-pressed', String(!active))
    render()
  })
  reset.addEventListener('click', fitMap)
  render()
  if (map) fitMap()
}

start()
